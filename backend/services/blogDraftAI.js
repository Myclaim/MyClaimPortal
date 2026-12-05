/*
 * "Draft with AI" for the Website Content blog editor.
 * Asks Claude for a first draft of a blog post (title, intro, sections) as JSON that
 * matches the editor's fields. The super admin always reviews and edits it before
 * publishing; nothing is saved here.
 *
 * Needs ANTHROPIC_API_KEY in the backend environment. Without it, isConfigured() is
 * false and the portal shows a short message instead of the button doing anything.
 */
const Anthropic = require('@anthropic-ai/sdk');

const MODEL = 'claude-opus-5-5';

const DRAFT_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Blog title, under 110 characters' },
    intro: { type: 'string', description: 'Opening paragraph, 2-4 sentences' },
    sections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string' },
          body: { type: 'string', description: 'One to three paragraphs separated by a blank line' },
          bullets: { type: 'array', items: { type: 'string' } },
        },
        required: ['heading', 'body', 'bullets'],
        additionalProperties: false,
      },
    },
  },
  required: ['title', 'intro', 'sections'],
  additionalProperties: false,
};

const SYSTEM = `You write blog posts for MyClaim India, an advisory in Surat that helps Indian investors, NRIs and legal heirs recover unclaimed shares, dividends and holdings transferred to the IEPF (Investor Education and Protection Fund).

Readers are ordinary shareholders and families, often older or living abroad, who may not know the IEPF process. Write in clear, plain English with short paragraphs. Explain any term like IEPF, RTA, IEPF-5 or transmission the first time it appears.

Be accurate and careful with facts:
- Only state a figure about the company if the editor gave it to you. Do not invent dates, share counts, rupee amounts, statistics or quotes.
- Describe the general IEPF rules as they are: shares move to the IEPF after dividends stay unclaimed for seven consecutive years, and owners or legal heirs can reclaim them through Form IEPF-5 with the company's verification.
- Do not promise results or timelines; outcomes depend on each case.
- End with a short section on how MyClaim India can help (free first consultation, success-fee model with zero upfront service fees).

Return 4 to 6 sections. Use bullets only where a list genuinely helps (documents, steps); otherwise return an empty bullets array.`;

function isConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

let client = null;
const getClient = () => {
  if (!client) client = new Anthropic();
  return client;
};

/**
 * @param {{company?: string, ticker?: string, amount?: string, notes?: string}} input
 * @returns {Promise<{title: string, intro: string, sections: {heading: string, body: string, bullets: string[]}[]}>}
 */
async function draftBlogPost({ company = '', ticker = '', amount = '', notes = '' }) {
  const facts = [
    company && `Company: ${company}`,
    ticker && `NSE ticker: ${ticker}`,
    amount && `Value of this company's unclaimed shares in its IEPF account: ₹${amount} crore`,
    notes && `Editor's notes and facts to use:\n${notes}`,
  ].filter(Boolean).join('\n');

  const response = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM,
    messages: [{
      role: 'user',
      content: `Write a first draft of a blog post for the MyClaim India Resources page.\n\n${facts || 'Topic: how to recover unclaimed shares from the IEPF.'}`,
    }],
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: DRAFT_SCHEMA } },
    // if the model declines, the API retries on a fallback model in the same call
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  });

  if (response.stop_reason === 'refusal') {
    throw Object.assign(new Error('The AI could not write this draft. Please write it yourself or change the notes.'), { status: 422, expose: true });
  }
  if (response.stop_reason === 'max_tokens') {
    throw Object.assign(new Error('The AI draft was too long. Please try again with shorter notes.'), { status: 502, expose: true });
  }
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const draft = JSON.parse(text);
  return {
    title: String(draft.title || '').trim(),
    intro: String(draft.intro || '').trim(),
    sections: (draft.sections || []).map((s) => ({
      heading: String(s.heading || '').trim(),
      body: String(s.body || '').trim(),
      bullets: (s.bullets || []).map((b) => String(b).trim()).filter(Boolean),
    })),
  };
}

module.exports = { draftBlogPost, isConfigured, MODEL };
