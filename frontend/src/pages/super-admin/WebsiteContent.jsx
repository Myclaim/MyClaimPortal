/*
 * Super Admin → Website Content.
 * Lets the super admin add, edit, publish, feature and reorder the reviews,
 * blog posts and news shown on the public website, without touching code.
 * Backed by /api/site-content (see backend/routes/siteContentRoutes.js).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Star, Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, Home as HomeIcon,
  ExternalLink, X, Search, MessageSquare, Newspaper, FileText, Download, Clock, Check, Loader2, Sparkles, Mail,
} from 'lucide-react';
import api from '../../services/api';
import { POST_THEMES, REVIEW_CATEGORIES, initials, clearSiteContentCache } from '../landing/shared/siteContent';

const TABS = [
  { id: 'reviews', label: 'Reviews', icon: MessageSquare, add: 'Add review', site: '/reviews' },
  { id: 'posts', label: 'Blogs', icon: FileText, add: 'Add blog', site: '/resources' },
  { id: 'news', label: 'News', icon: Newspaper, add: 'Add news', site: '/resources#news' },
];

const today = () => new Date().toISOString().slice(0, 10);
const dayOf = (d) => (d ? new Date(d).toISOString().slice(0, 10) : today());
const fmtDay = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const EMPTY = {
  reviews: { kind: 'client', name: '', role: '', quote: '', caseLabel: '', categories: [], rating: 5, featured: false, showOnHome: false, status: 'draft' },
  posts: { title: '', slug: '', company: '', ticker: '', amount: '', theme: 'blue', date: today(), intro: '', sections: [], featured: false, status: 'draft' },
  news: { title: '', summary: '', date: today(), url: '', status: 'draft' },
};

const isScheduled = (type, it) => type === 'posts' && it.status === 'published' && new Date(it.date) > new Date();

function StatusBadge({ type, item }) {
  if (isScheduled(type, item)) {
    return <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"><Clock size={12} />Scheduled · {fmtDay(item.date)}</span>;
  }
  return item.status === 'published'
    ? <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><Check size={12} />Live</span>
    : <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">Draft</span>;
}

const inputCls = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';
const labelCls = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400';

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
      <span className={`relative h-5 w-9 rounded-full transition ${checked ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  );
}

/* ---------- previews (look like the website cards) ---------- */
function ReviewPreview({ f }) {
  return (
    <div className={`rounded-2xl border p-5 ${f.featured ? 'border-transparent bg-gradient-to-br from-emerald-900 to-emerald-700 text-white' : 'border-slate-200 bg-white text-slate-800'}`}>
      <div className="flex items-center justify-between">
        <span className="text-amber-400">{'★'.repeat(f.rating || 5)}</span>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${f.featured ? 'bg-white/15 text-emerald-100' : 'bg-emerald-50 text-emerald-700'}`}>{f.kind === 'partner' ? 'Certified Partner' : 'Verified Claimant'}</span>
      </div>
      <p className="mt-3 text-sm leading-relaxed">“{f.quote || 'Review text will appear here…'}”</p>
      {f.caseLabel && <span className={`mt-3 inline-block rounded-full px-2.5 py-1 text-[11px] font-semibold ${f.featured ? 'bg-white/10' : 'bg-emerald-50 text-emerald-700'}`}>{f.caseLabel}</span>}
      <div className="mt-4 flex items-center gap-3 border-t border-current/10 pt-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-500 text-xs font-bold text-white">{initials(f.name) || '?'}</span>
        <div><b className="block text-sm">{f.name || 'Name'}</b><small className="opacity-70">{f.role || 'Role / city'}</small></div>
      </div>
    </div>
  );
}

function PostCover({ f }) {
  const [c1, c2] = POST_THEMES[f.theme] || POST_THEMES.blue;
  return (
    <div className="relative overflow-hidden rounded-2xl p-5 text-white" style={{ background: `linear-gradient(160deg, ${c2}, ${c1} 55%, #0b1020)` }}>
      <span className="rounded-full border border-white/30 bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-widest">{(f.ticker || 'TICKER').toUpperCase()} · IEPF</span>
      <div className="mt-8 font-serif text-4xl font-extrabold">₹{f.amount || '0'}<small className="ml-1 text-base font-semibold opacity-80">Cr</small></div>
      <div className="text-sm opacity-90">{f.company || 'Company name'}</div>
    </div>
  );
}

/* ---------- editors ---------- */
function ReviewForm({ f, set }) {
  const toggleCat = (k) => set({ categories: f.categories.includes(k) ? f.categories.filter((c) => c !== k) : [...f.categories, k] });
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {['client', 'partner'].map((k) => (
          <button key={k} type="button" onClick={() => set({ kind: k })}
            className={`flex-1 rounded-xl border px-3 py-2 text-sm font-semibold ${f.kind === k ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300' : 'border-slate-200 text-slate-600 dark:border-slate-600 dark:text-slate-300'}`}>
            {k === 'client' ? 'Client review' : 'Partner / Associate review'}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name *"><input className={inputCls} value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Dr. Ramesh Kania" /></Field>
        <Field label="Role / city"><input className={inputCls} value={f.role} onChange={(e) => set({ role: e.target.value })} placeholder={f.kind === 'partner' ? 'e.g. Chartered Accountant (Ahmedabad)' : 'e.g. USA NRI Investor'} /></Field>
      </div>
      <Field label="Review *"><textarea className={inputCls} rows={5} value={f.quote} onChange={(e) => set({ quote: e.target.value })} placeholder="What the client said, in their words" /></Field>
      <Field label="Case / result (optional)" hint="Shown as a green tag, e.g. “Titan & Reliance IEPF Recovery (₹42 Lakhs)”">
        <input className={inputCls} value={f.caseLabel} onChange={(e) => set({ caseLabel: e.target.value })} />
      </Field>
      {f.kind === 'client' && (
        <div>
          <span className={labelCls}>Claim type (for the Reviews page filters)</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(REVIEW_CATEGORIES).map(([k, v]) => (
              <button key={k} type="button" onClick={() => toggleCat(k)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${f.categories.includes(k) ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 text-slate-600 dark:border-slate-600 dark:text-slate-300'}`}>{v}</button>
            ))}
          </div>
        </div>
      )}
      <div>
        <span className={labelCls}>Stars</span>
        <div className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => set({ rating: n })} aria-label={`${n} stars`}>
            <Star size={22} className={n <= f.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />
          </button>
        ))}</div>
      </div>
      <div className="flex flex-wrap gap-6 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
        <Toggle checked={f.featured} onChange={(v) => set({ featured: v })} label="Featured (big card + top carousel on Reviews page)" />
        <Toggle checked={f.showOnHome} onChange={(v) => set({ showOnHome: v })} label={f.kind === 'partner' ? 'Show on Home & Become Associate' : 'Show on Home page'} />
      </div>
    </div>
  );
}

/* ---------- "Draft with AI" (blogs) ---------- */
let aiStatus = null; // { available } once checked
function AIDraftBox({ f, set }) {
  const [status, setStatus] = useState(aiStatus);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (aiStatus) return;
    api.get('/site-content/admin/ai-status')
      .then((r) => { aiStatus = { available: !!r.data.available }; setStatus(aiStatus); })
      .catch(() => setStatus({ available: false }));
  }, []);
  const hasText = f.title.trim() || f.intro.trim() || f.sections.length;
  const run = async () => {
    if (!f.company.trim() && !notes.trim()) { setMsg('Enter the company above or a few notes first.'); return; }
    if (hasText && !window.confirm('Replace the current title, intro and sections with an AI draft?')) return;
    setBusy(true); setMsg('');
    try {
      const r = await api.post('/site-content/admin/ai-draft', { company: f.company, ticker: f.ticker, amount: f.amount, notes }, { timeout: 180000 });
      const d = r.data.draft;
      set({ title: d.title, intro: d.intro, sections: d.sections });
      setMsg('Draft ready below. Please read and correct it before publishing.');
    } catch (e) {
      setMsg(e.response?.data?.message || 'The AI draft could not be created right now.');
    }
    setBusy(false);
  };
  if (!status) return null;
  return (
    <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3 dark:border-violet-500/30 dark:bg-violet-500/10">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-800 dark:text-violet-200"><Sparkles size={16} />Draft with AI</div>
      {status.available ? (
        <>
          <textarea className={inputCls} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional: facts the AI should use (e.g. year of transfer, number of shareholders, a client story). It will not invent figures." />
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" disabled={busy} onClick={run} className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}{busy ? 'Writing… (about a minute)' : 'Write first draft'}
            </button>
            {msg && <span className="text-xs text-violet-900 dark:text-violet-200">{msg}</span>}
          </div>
        </>
      ) : (
        <p className="text-xs text-violet-900/80 dark:text-violet-200/80">Not set up yet: ask the developer to add an <code>ANTHROPIC_API_KEY</code> to the backend. You can still write the blog yourself.</p>
      )}
    </div>
  );
}

function PostForm({ f, set }) {
  const setSection = (i, patch) => set({ sections: f.sections.map((s, k) => (k === i ? { ...s, ...patch } : s)) });
  const moveSection = (i, d) => {
    const a = [...f.sections]; const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; set({ sections: a });
  };
  return (
    <div className="space-y-4">
      <Field label="Title *"><input className={inputCls} value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. HDFC Bank’s IEPF Account Holds Unclaimed Shares Valued at ₹1,700 Crore" /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Company"><input className={inputCls} value={f.company} onChange={(e) => set({ company: e.target.value })} placeholder="HDFC Bank" /></Field>
        <Field label="NSE ticker"><input className={inputCls} value={f.ticker} onChange={(e) => set({ ticker: e.target.value.toUpperCase() })} placeholder="HDFCBANK" /></Field>
        <Field label="Amount (₹ Cr)"><input className={inputCls} value={f.amount} onChange={(e) => set({ amount: e.target.value })} placeholder="1,700" /></Field>
      </div>
      <AIDraftBox f={f} set={set} />
      <div>
        <span className={labelCls}>Cover colour</span>
        <div className="flex flex-wrap gap-2">
          {Object.entries(POST_THEMES).map(([k, [c1, c2]]) => (
            <button key={k} type="button" onClick={() => set({ theme: k })} aria-label={k}
              className={`h-9 w-9 rounded-full ring-offset-2 ${f.theme === k ? 'ring-2 ring-emerald-500' : ''}`}
              style={{ background: `linear-gradient(135deg, ${c2}, ${c1})` }} />
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Publish date" hint="A future date schedules the blog: it goes live on that day.">
          <input type="date" className={inputCls} value={dayOf(f.date)} onChange={(e) => set({ date: e.target.value })} />
        </Field>
        <Field label="Web address" hint="Made from the title if left empty.">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 pl-3 text-sm text-slate-400 dark:border-slate-600 dark:bg-slate-800">
            /resources/<input className="w-full bg-transparent px-1 py-2 text-slate-900 outline-none dark:text-slate-100" value={f.slug} onChange={(e) => set({ slug: e.target.value })} placeholder="hdfc-bank-iepf" />
          </div>
        </Field>
      </div>
      <Field label="Intro *" hint="The first paragraph. Also used on the blog card."><textarea className={inputCls} rows={4} value={f.intro} onChange={(e) => set({ intro: e.target.value })} /></Field>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className={labelCls}>Sections</span>
          <button type="button" onClick={() => set({ sections: [...f.sections, { heading: '', body: '', bullets: [] }] })}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300"><Plus size={14} />Add section</button>
        </div>
        {!f.sections.length && (
          <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-slate-600">
            No sections yet. Until you add some, the blog shows MyClaim’s standard “How to claim unclaimed shares from IEPF” guide below the intro.
          </p>
        )}
        <div className="space-y-3">
          {f.sections.map((s, i) => (
            <div key={i} className="rounded-xl border border-slate-200 p-3 dark:border-slate-600">
              <div className="mb-2 flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-md bg-emerald-500 text-xs font-bold text-white">{i + 1}</span>
                <input className={inputCls} value={s.heading} onChange={(e) => setSection(i, { heading: e.target.value })} placeholder="Section heading" />
                <button type="button" onClick={() => moveSection(i, -1)} className="rounded p-1 text-slate-400 hover:text-slate-700" aria-label="Move up"><ArrowUp size={16} /></button>
                <button type="button" onClick={() => moveSection(i, 1)} className="rounded p-1 text-slate-400 hover:text-slate-700" aria-label="Move down"><ArrowDown size={16} /></button>
                <button type="button" onClick={() => set({ sections: f.sections.filter((_, k) => k !== i) })} className="rounded p-1 text-slate-400 hover:text-red-600" aria-label="Remove section"><Trash2 size={16} /></button>
              </div>
              <textarea className={inputCls} rows={4} value={s.body} onChange={(e) => setSection(i, { body: e.target.value })} placeholder="Text. Leave an empty line between paragraphs." />
              <textarea className={`${inputCls} mt-2`} rows={2} value={(s.bullets || []).join('\n')} onChange={(e) => setSection(i, { bullets: e.target.value.split('\n') })} placeholder="Bullet points (optional), one per line" />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
        <Toggle checked={f.featured} onChange={(v) => set({ featured: v })} label="Featured (big card at the top of the Resources page)" />
      </div>
    </div>
  );
}

function NewsForm({ f, set }) {
  return (
    <div className="space-y-4">
      <Field label="Headline *"><input className={inputCls} value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. IEPFA reaches out to top hundred firms to ease investor claims" /></Field>
      <Field label="Short summary"><textarea className={inputCls} rows={3} value={f.summary} onChange={(e) => set({ summary: e.target.value })} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date"><input type="date" className={inputCls} value={dayOf(f.date)} onChange={(e) => set({ date: e.target.value })} /></Field>
        <Field label="Source link (optional)" hint="The headline will open this page."><input className={inputCls} value={f.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://…" /></Field>
      </div>
    </div>
  );
}

function validate(type, f) {
  if (type === 'reviews') {
    if (!f.name.trim()) return 'Please enter the name.';
    if (!f.quote.trim()) return 'Please enter the review text.';
  }
  if (type === 'posts') {
    if (!f.title.trim()) return 'Please enter the blog title.';
    if (!f.intro.trim()) return 'Please write the intro paragraph.';
  }
  if (type === 'news') {
    if (!f.title.trim()) return 'Please enter the headline.';
    if (f.url && !/^https?:\/\//i.test(f.url.trim())) return 'The source link must start with http:// or https://';
  }
  return '';
}

function Editor({ type, initial, onClose, onSaved }) {
  const [f, setF] = useState(() => ({ ...EMPTY[type], ...initial, date: initial?.date ? dayOf(initial.date) : EMPTY[type].date }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (patch) => setF((cur) => ({ ...cur, ...patch }));
  const tab = TABS.find((t) => t.id === type);

  const save = async (status) => {
    const msg = validate(type, f);
    if (msg) { setError(msg); return; }
    setSaving(true); setError('');
    const body = { ...f, status };
    if (type === 'posts') body.sections = f.sections.map((s) => ({ ...s, bullets: (s.bullets || []).map((b) => b.trim()).filter(Boolean) }));
    try {
      const res = initial?._id
        ? await api.put(`/site-content/admin/${type}/${initial._id}`, body)
        : await api.post(`/site-content/admin/${type}`, body);
      onSaved(res.data.item, status);
    } catch (e) {
      setError(e.response?.data?.message || 'Could not save. Please try again.');
      setSaving(false);
    }
  };

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-slate-900/40 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex h-full w-full max-w-5xl flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{initial?._id ? `Edit ${tab.label.replace(/s$/, '').toLowerCase()}` : tab.add}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close"><X size={20} /></button>
        </div>
        <div className="grid flex-1 gap-6 overflow-y-auto p-6 lg:grid-cols-[1fr_340px]">
          <div>
            {type === 'reviews' && <ReviewForm f={f} set={set} />}
            {type === 'posts' && <PostForm f={f} set={set} />}
            {type === 'news' && <NewsForm f={f} set={set} />}
          </div>
          <aside className="lg:sticky lg:top-0 lg:self-start">
            <span className={labelCls}>Preview</span>
            {type === 'reviews' && <ReviewPreview f={f} />}
            {type === 'posts' && (
              <div className="space-y-3 rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
                <PostCover f={f} />
                <b className="block text-sm text-slate-900 dark:text-white">{f.title || 'Blog title'}</b>
                <p className="line-clamp-4 text-xs text-slate-500">{f.intro || 'Intro paragraph…'}</p>
              </div>
            )}
            {type === 'news' && (
              <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
                <span className="text-xs font-bold uppercase tracking-wide text-emerald-600">{fmtDay(f.date || today())}</span>
                <b className="mt-1 block text-sm text-slate-900 dark:text-white">{f.title || 'Headline'}</b>
                <p className="mt-1 text-xs text-slate-500">{f.summary}</p>
                <span className="mt-2 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">Regulatory update</span>
              </div>
            )}
          </aside>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-700">
          <span className="text-sm text-red-600">{error}</span>
          <div className="flex gap-2">
            <button type="button" disabled={saving} onClick={() => save('draft')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">Save as draft</button>
            <button type="button" disabled={saving} onClick={() => save('published')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
              {saving && <Loader2 size={16} className="animate-spin" />}
              {type === 'posts' && f.date > today() ? 'Schedule' : 'Publish on website'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- newsletter subscribers ---------- */
function SubscribersPanel({ flash }) {
  const [subs, setSubs] = useState(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    api.get('/newsletter')
      .then((r) => setSubs(r.data.subscribers || []))
      .catch((e) => { setError(e.response?.data?.message || 'Could not load subscribers.'); setSubs([]); });
  }, []);
  const shown = (subs || []).filter((x) => !q.trim() || `${x.email} ${x.source}`.toLowerCase().includes(q.trim().toLowerCase()));
  const exportCsv = () => {
    const rows = [['Email', 'Signed up on', 'Signed up', 'Status'], ...shown.map((x) => [x.email, x.source || '', new Date(x.createdAt).toISOString().slice(0, 10), x.status])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `newsletter-subscribers-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const remove = async (x) => {
    if (!window.confirm(`Remove ${x.email} from the newsletter list?`)) return;
    try {
      await api.delete(`/newsletter/${x._id}`);
      setSubs((list) => list.filter((y) => y._id !== x._id));
      flash('Removed');
    } catch (e) { flash(e.response?.data?.message || 'Could not remove.'); }
  };
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search emails…" />
        </label>
        <button type="button" onClick={exportCsv} disabled={!shown.length} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
          <Download size={16} />Export CSV
        </button>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        {!subs && <div className="flex items-center justify-center gap-2 p-10 text-slate-500"><Loader2 size={18} className="animate-spin" />Loading…</div>}
        {subs && !shown.length && <div className="p-10 text-center text-sm text-slate-500">{q ? 'Nothing matches your search.' : 'No one has signed up for the newsletter yet.'}</div>}
        {shown.map((x) => (
          <div key={x._id} className="flex items-center gap-4 border-b border-slate-100 px-4 py-3 last:border-0 dark:border-slate-800">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><Mail size={16} /></span>
            <div className="min-w-0 flex-1">
              <b className="block truncate text-slate-900 dark:text-white">{x.email}</b>
              <small className="text-slate-500 dark:text-slate-400">{x.source || 'Website'} · {fmtDay(x.createdAt)}</small>
            </div>
            <button type="button" onClick={() => remove(x)} title="Remove" className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 size={18} /></button>
          </div>
        ))}
      </div>
      {subs && <p className="mt-3 text-xs text-slate-400">{subs.length} subscriber{subs.length === 1 ? '' : 's'} in total.</p>}
    </>
  );
}

/* ---------- page ---------- */
export default function WebsiteContent() {
  const [tab, setTab] = useState('reviews');
  const [data, setData] = useState({ reviews: null, posts: null, news: null });
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // {item} or {item: null} for new
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);

  const flash = (m) => { setToast(m); window.setTimeout(() => setToast(''), 3500); };

  const load = useCallback(async (type) => {
    try {
      const res = await api.get(`/site-content/admin/${type}`);
      setData((d) => ({ ...d, [type]: res.data.items }));
      setError('');
    } catch (e) {
      setError(e.response?.data?.message || 'Could not load website content.');
      setData((d) => ({ ...d, [type]: d[type] || [] }));
    }
  }, []);

  useEffect(() => { TABS.forEach((t) => load(t.id)); }, [load]);

  const items = data[tab]; // undefined on the Subscribers tab
  const shown = useMemo(() => {
    if (!items) return [];
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter((it) => [it.name, it.role, it.quote, it.title, it.company, it.summary].join(' ').toLowerCase().includes(s));
  }, [items, q]);

  const changed = () => clearSiteContentCache();

  const patch = async (it, body, msg) => {
    try {
      const res = await api.put(`/site-content/admin/${tab}/${it._id}`, body);
      setData((d) => ({ ...d, [tab]: d[tab].map((x) => (x._id === it._id ? res.data.item : x)) }));
      changed(); if (msg) flash(msg);
    } catch (e) { flash(e.response?.data?.message || 'Could not update.'); }
  };

  const remove = async (it) => {
    const name = it.name || it.title;
    if (!window.confirm(`Delete “${name}”? It will be removed from the website. This cannot be undone.`)) return;
    try {
      await api.delete(`/site-content/admin/${tab}/${it._id}`);
      setData((d) => ({ ...d, [tab]: d[tab].filter((x) => x._id !== it._id) }));
      changed(); flash('Deleted');
    } catch (e) { flash(e.response?.data?.message || 'Could not delete.'); }
  };

  const move = async (index, dir) => {
    const list = [...items];
    const j = index + dir;
    if (j < 0 || j >= list.length) return;
    [list[index], list[j]] = [list[j], list[index]];
    setData((d) => ({ ...d, [tab]: list }));
    try { await api.post(`/site-content/admin/${tab}/reorder`, { ids: list.map((x) => x._id) }); changed(); } catch { load(tab); }
  };

  const importDefaults = async () => {
    setBusy(true);
    try {
      const res = await api.post('/site-content/admin/import-defaults');
      const a = res.data.added || {};
      await Promise.all(TABS.map((t) => load(t.id)));
      changed();
      flash(`Imported ${a.reviews || 0} reviews, ${a.posts || 0} blogs and ${a.news || 0} news items.`);
    } catch (e) { flash(e.response?.data?.message || 'Import failed.'); }
    setBusy(false);
  };

  const onSaved = (item, status) => {
    setData((d) => {
      const list = d[tab] || [];
      const exists = list.some((x) => x._id === item._id);
      return { ...d, [tab]: exists ? list.map((x) => (x._id === item._id ? item : x)) : [item, ...list] };
    });
    setEditing(null);
    changed();
    flash(status === 'published' ? (isScheduled(tab, item) ? 'Scheduled' : 'Published on the website') : 'Saved as draft');
  };

  const nothingYet = data.reviews && data.posts && data.news && !data.reviews.length && !data.posts.length && !data.news.length;
  const current = TABS.find((t) => t.id === tab);

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Website Content</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Add and update the reviews, blogs and news on myclaimindia.com. Changes go live as soon as you publish.</p>
        </div>
        <a href={current ? current.site : '/'} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
          <ExternalLink size={16} />View on website
        </a>
      </div>

      {nothingYet && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <div>
            <b className="text-emerald-900 dark:text-emerald-200">Start with what is on the website today</b>
            <p className="text-sm text-emerald-800/80 dark:text-emerald-200/70">Copy the website’s current 10 reviews, 5 blogs and 4 news items here so you can edit them.</p>
          </div>
          <button type="button" disabled={busy} onClick={importDefaults} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}Import current website content
          </button>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex rounded-2xl bg-slate-100 p-1 dark:bg-slate-800">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => { setTab(t.id); setQ(''); }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === t.id ? 'bg-white text-emerald-700 shadow-sm dark:bg-slate-700 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'}`}>
              <t.icon size={16} />{t.label}
              <span className="rounded-full bg-slate-200 px-2 text-xs dark:bg-slate-600">{data[t.id] ? data[t.id].length : '…'}</span>
            </button>
          ))}
          <button type="button" onClick={() => { setTab('subscribers'); setQ(''); }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === 'subscribers' ? 'bg-white text-emerald-700 shadow-sm dark:bg-slate-700 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'}`}>
            <Mail size={16} />Subscribers
          </button>
        </div>
        {current && (<>
        <label className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${current.label.toLowerCase()}…`} />
        </label>
        <button type="button" onClick={() => setEditing({ item: null })} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
          <Plus size={16} />{current.add}
        </button>
        </>)}
      </div>

      {tab === 'subscribers' && <SubscribersPanel flash={flash} />}
      {current && (<>

      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        {!items && <div className="flex items-center justify-center gap-2 p-10 text-slate-500"><Loader2 size={18} className="animate-spin" />Loading…</div>}
        {items && !shown.length && (
          <div className="p-10 text-center text-sm text-slate-500">{q ? 'Nothing matches your search.' : `No ${current.label.toLowerCase()} yet. Click “${current.add}” to create the first one.`}</div>
        )}
        {shown.map((it) => {
          const index = items.indexOf(it);
          const title = it.name || it.title;
          const sub = tab === 'reviews' ? `${it.kind === 'partner' ? 'Partner' : 'Client'}${it.role ? ` · ${it.role}` : ''}`
            : tab === 'posts' ? `${it.company || 'Blog'} · ${fmtDay(it.date)}` : fmtDay(it.date);
          const text = it.quote || it.intro || it.summary;
          return (
            <div key={it._id} className="flex flex-wrap items-start gap-4 border-b border-slate-100 p-4 last:border-0 dark:border-slate-800">
              {!q && (
                <div className="flex flex-col">
                  <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="rounded p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30" aria-label="Move up"><ArrowUp size={16} /></button>
                  <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} className="rounded p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30" aria-label="Move down"><ArrowDown size={16} /></button>
                </div>
              )}
              {tab === 'reviews' && <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-500 text-sm font-bold text-white">{initials(it.name)}</span>}
              {tab === 'posts' && <span className="h-10 w-14 shrink-0 rounded-lg" style={{ background: `linear-gradient(135deg, ${(POST_THEMES[it.theme] || POST_THEMES.blue)[1]}, ${(POST_THEMES[it.theme] || POST_THEMES.blue)[0]})` }} />}
              <div className="min-w-0 flex-1 basis-48">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-slate-900 dark:text-white">{title}</b>
                  <StatusBadge type={tab} item={it} />
                  {it.featured && <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"><Star size={12} className="fill-current" />Featured</span>}
                  {it.showOnHome && <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"><HomeIcon size={12} />On home</span>}
                </div>
                <small className="text-slate-500 dark:text-slate-400">{sub}</small>
                {text && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{text}</p>}
              </div>
              <div className="ml-auto flex items-center gap-1">
                {tab !== 'news' && (
                  <button type="button" onClick={() => patch(it, { featured: !it.featured }, it.featured ? 'Removed from featured' : 'Marked as featured')} title={it.featured ? 'Remove from featured' : 'Mark as featured'} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <Star size={18} className={it.featured ? 'fill-amber-400 text-amber-400' : ''} />
                  </button>
                )}
                {tab === 'reviews' && (
                  <button type="button" onClick={() => patch(it, { showOnHome: !it.showOnHome }, it.showOnHome ? 'Removed from home page' : 'Shown on home page')} title={it.showOnHome ? 'Remove from home page' : 'Show on home page'} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                    <HomeIcon size={18} className={it.showOnHome ? 'text-sky-600' : ''} />
                  </button>
                )}
                <button type="button" onClick={() => patch(it, { status: it.status === 'published' ? 'draft' : 'published' }, it.status === 'published' ? 'Hidden from the website' : 'Published on the website')} title={it.status === 'published' ? 'Hide from website (make draft)' : 'Publish'} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
                  {it.status === 'published' ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
                {tab === 'posts' && it.status === 'published' && !isScheduled(tab, it) && (
                  <a href={`/resources/${it.slug}`} target="_blank" rel="noopener noreferrer" title="Open on website" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><ExternalLink size={18} /></a>
                )}
                <button type="button" onClick={() => setEditing({ item: it })} title="Edit" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil size={18} /></button>
                <button type="button" onClick={() => remove(it)} title="Delete" className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 size={18} /></button>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-slate-400">Use the arrows to change the order on the website. The first review is shown as the big card on the Reviews page.</p>
      </>)}

      {editing && <Editor type={tab} initial={editing.item} onClose={() => setEditing(null)} onSaved={onSaved} />}
      {toast && <div className="fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl">{toast}</div>}
    </div>
  );
}
