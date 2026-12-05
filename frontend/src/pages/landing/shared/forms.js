/*
 * Sending public website forms to the backend.
 *
 * Every lead form posts to /leads/public with the real country code, the company /
 * folio number, the page it came from and a full copy of the submitted fields, so
 * nothing the visitor typed is lost. The notes use the "[Label: value]" format the
 * portal's Lead Centre reads, so City / Category / Source show in their own columns.
 *
 * These functions throw when saving fails, so the page can tell the visitor to try
 * again instead of showing a false "received" message.
 */
import api from '../../../services/api';

const clean = (v) => String(v == null ? '' : v).replace(/[[\]]/g, '').trim();

// "IN +91" -> "+91"
export const dialCode = (v) => {
  const m = String(v || '').match(/\+\d{1,4}/);
  return m ? m[0] : '';
};

export function leadNotes({ city, category, source, lines = [] }) {
  const head = `[City: ${clean(city) || 'N/A'}] [Category: ${clean(category) || 'N/A'}] [Source: ${clean(source) || 'Website'}] [Priority: Medium]`;
  const body = lines.filter(([, v]) => clean(v)).map(([k, v]) => `${k}: ${String(v).trim()}`).join('\n');
  return body ? `${head}\n\n${body}` : head;
}

/*
 * lead = { firstName, lastName, name, email, countryCode, mobile, city, company,
 *          serviceInterest, category, source, message, formData }
 */
export async function submitWebsiteLead(lead) {
  const countryCode = dialCode(lead.countryCode) || '+91';
  const mobile = String(lead.mobile || '').replace(/[^\d]/g, '');
  const source = lead.source || 'Website';
  // forms with a single "Name" field: split it so first / last name are filled too
  const [first, ...rest] = clean(lead.name).split(/\s+/);
  const res = await api.post('/leads/public', {
    firstName: clean(lead.firstName) || first || '',
    lastName: clean(lead.lastName) || rest.join(' '),
    name: clean(lead.name) || undefined,
    email: clean(lead.email),
    countryCode,
    mobile,
    phone: `${countryCode} ${mobile}`,
    city: clean(lead.city),
    company: clean(lead.company),
    serviceInterest: lead.serviceInterest || 'IEPF Claim & Verification',
    source,
    formData: lead.formData,
    notes: leadNotes({
      city: lead.city,
      category: lead.category || lead.serviceInterest,
      source,
      lines: [['Company / folio', lead.company], ['Email', lead.email], ['Message', lead.message]],
    }),
  });
  if (!res.data || res.data.success === false) throw new Error((res.data && res.data.message) || 'Could not save');
  return res.data;
}

export async function subscribeNewsletter(email, source) {
  const res = await api.post('/newsletter', { email: String(email || '').trim(), source: source || 'Website' });
  if (!res.data || res.data.success === false) throw new Error((res.data && res.data.message) || 'Could not subscribe');
  return res.data;
}

// Readable message for a failed submission
export const submitError = (err) => (err && err.response && err.response.data && err.response.data.message)
  || 'Could not send right now. Please check your internet and try again, or call +91 85110 00454.';
