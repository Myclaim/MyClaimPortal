/*
 * Super Admin → Website Enquiries.
 * Every submission from the public website's forms: which form it came from and every
 * field the visitor filled in, with quick Call / WhatsApp / Email and a follow-up status.
 * Leads also appear in Lead Centre; Become Associate applications are a separate tab.
 * Backed by /api/website-enquiries (backend/routes/websiteEnquiryRoutes.js).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Inbox, Search, Phone, Mail, MessageCircle, X, Download, Loader2, RefreshCw, ExternalLink, Users, UserPlus,
} from 'lucide-react';
import api from '../../services/api';

const LEAD_STATUS = {
  new: { label: 'New', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' },
  in_discussion: { label: 'Contacted', cls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300' },
  converted: { label: 'Converted', cls: 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300' },
  not_interested: { label: 'Not interested', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
};
const PARTNER_STATUS = {
  pending: { label: 'New', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300' },
  contacted: { label: 'Contacted', cls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300' },
  approved: { label: 'Approved', cls: 'bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300' },
  rejected: { label: 'Rejected', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
};

// Friendly names for the fields the website forms send
const FIELD_LABELS = {
  first_name: 'First name', last_name: 'Last name', name: 'Name', email: 'Email',
  country_code: 'Country code', prefix: 'Country code', mobile: 'Mobile', contact: 'Mobile',
  company: 'Company / folio no.', category: 'Claim category', topic: 'Needs help with',
  city: 'City / country', mes: 'Message / query', profession: 'Profession',
};
const FIELD_ORDER = ['first_name', 'last_name', 'name', 'country_code', 'prefix', 'mobile', 'contact', 'email', 'city', 'company', 'category', 'topic', 'profession', 'mes'];
const labelFor = (k) => FIELD_LABELS[k] || k.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const formName = (source) => (source ? source.replace(/^Website\s*·\s*/, '') : 'Older website form');
const fmtWhen = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const digits = (p) => String(p || '').replace(/[^\d]/g, '');
const inputCls = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';

function Pill({ map, value }) {
  const s = map[value] || { label: value, cls: 'bg-slate-100 text-slate-600' };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.cls}`}>{s.label}</span>;
}

function ContactActions({ phone, email, name }) {
  const wa = digits(phone);
  return (
    <div className="flex flex-wrap gap-2">
      {phone && <a href={`tel:${phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"><Phone size={15} />Call</a>}
      {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${name || ''}, this is MyClaim India regarding your enquiry.`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-3 py-2 text-sm font-semibold text-white hover:opacity-90"><MessageCircle size={15} />WhatsApp</a>}
      {email && <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"><Mail size={15} />Email</a>}
    </div>
  );
}

function DetailRows({ rows }) {
  return (
    <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-[150px_1fr] gap-3 px-4 py-2.5">
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{k}</dt>
          <dd className="whitespace-pre-wrap break-words text-sm text-slate-900 dark:text-slate-100">{v || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

function Drawer({ title, sub, onClose, children }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-slate-900/40 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <div><h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>{sub}</div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close"><X size={20} /></button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

function LeadDetail({ lead, onClose, onStatus }) {
  const fd = lead.formData || {};
  const keys = Object.keys(fd).sort((a, b) => (FIELD_ORDER.indexOf(a) + 1 || 99) - (FIELD_ORDER.indexOf(b) + 1 || 99));
  const formRows = keys.map((k) => [labelFor(k), fd[k]]);
  const saved = [
    ['Name', lead.name], ['Phone', lead.phone], ['Email', lead.email], ['City', lead.city],
    ['Company / folio', lead.company], ['Service', lead.serviceInterest],
  ];
  return (
    <Drawer title={lead.name} onClose={onClose}
      sub={<p className="mt-1 text-sm text-slate-500">{formName(lead.source)} · {fmtWhen(lead.createdAt)}</p>}>
      <ContactActions phone={lead.phone} email={lead.email} name={lead.firstName || lead.name} />
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">Follow-up status</span>
        <div className="flex flex-wrap gap-2">
          {Object.entries(LEAD_STATUS).map(([k, v]) => (
            <button key={k} type="button" onClick={() => onStatus(lead, k)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${lead.status === k ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800'}`}>{v.label}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">What they filled in</h3>
        {formRows.length ? <DetailRows rows={formRows} /> : <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500 dark:bg-slate-800">This enquiry came in before the form details were stored. Saved notes are shown below.</p>}
      </div>
      <div>
        <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">Saved lead</h3>
        <DetailRows rows={saved} />
        {lead.notes && <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{lead.notes}</pre>}
      </div>
      <a href="/leads" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300"><ExternalLink size={14} />Also in Lead Centre</a>
    </Drawer>
  );
}

function PartnerDetail({ item, onClose, onSave }) {
  const [notes, setNotes] = useState(item.notes || '');
  const rows = [
    ['Name', item.fullName], ['Mobile', item.phone], ['Email', item.email], ['City', item.city],
    ['Profession', item.profession], ['State', item.state], ['Country', item.country], ['Came from', item.referredBy], ['About', item.about],
  ].filter(([, v]) => v);
  return (
    <Drawer title={item.fullName} onClose={onClose}
      sub={<p className="mt-1 text-sm text-slate-500">Become Associate application · {fmtWhen(item.createdAt)}</p>}>
      <ContactActions phone={item.phone} email={item.email} name={item.fullName} />
      <div>
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">Status</span>
        <div className="flex flex-wrap gap-2">
          {Object.entries(PARTNER_STATUS).map(([k, v]) => (
            <button key={k} type="button" onClick={() => onSave(item, { status: k })}
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${item.status === k ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800'}`}>{v.label}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">What they filled in</h3>
        <DetailRows rows={rows} />
      </div>
      <div>
        <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">Your notes</h3>
        <textarea className={inputCls} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Called on 6 Dec, sending agreement" />
        <button type="button" onClick={() => onSave(item, { notes })} className="mt-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Save notes</button>
      </div>
    </Drawer>
  );
}

const toCsv = (rows) => rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
const download = (name, csv) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
};

export default function WebsiteEnquiries() {
  const [summary, setSummary] = useState(null);
  const [form, setForm] = useState(''); // '' = all lead forms, 'partners' = Become Associate
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [list, setList] = useState({ items: null, total: 0, page: 1, pages: 1 });
  const [loadingMore, setLoadingMore] = useState(false);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const partners = form === 'partners';
  const latest = useRef(0);

  const flash = (m) => { setToast(m); window.setTimeout(() => setToast(''), 3000); };

  const loadSummary = useCallback(() => api.get('/website-enquiries/summary').then((r) => setSummary(r.data)).catch(() => {}), []);

  const load = useCallback(async (pg = 1, silent = false) => {
    const ticket = ++latest.current;
    if (pg === 1 && !silent) setList((l) => ({ ...l, items: null }));
    try {
      const params = { page: pg, limit: 50, q: query || undefined, status: status || undefined };
      if (!partners && form) params.form = form;
      const r = await api.get(`/website-enquiries/${partners ? 'partners' : 'leads'}`, { params });
      if (ticket !== latest.current) return;
      setList((l) => ({ items: pg === 1 ? r.data.items : [...(l.items || []), ...r.data.items], total: r.data.total, page: r.data.page, pages: r.data.pages }));
      setError('');
    } catch (e) {
      if (ticket === latest.current) { setError(e.response?.data?.message || 'Could not load enquiries.'); setList((l) => ({ ...l, items: l.items || [] })); }
    }
  }, [form, status, query, partners]);

  useEffect(() => { loadSummary(); }, [loadSummary]);
  useEffect(() => { load(1); }, [load]);
  // new submissions show up on their own
  useEffect(() => {
    const t = window.setInterval(() => { if (!document.hidden) { loadSummary(); load(1, true); } }, 60000);
    return () => window.clearInterval(t);
  }, [load, loadSummary]);
  useEffect(() => { const t = window.setTimeout(() => setQuery(q.trim()), 350); return () => window.clearTimeout(t); }, [q]);

  const setLeadStatus = async (lead, s) => {
    try {
      await api.patch(`/website-enquiries/leads/${lead._id}`, { status: s });
      const upd = (x) => (x._id === lead._id ? { ...x, status: s } : x);
      setList((l) => ({ ...l, items: l.items.map(upd) }));
      setOpen((o) => (o && o.item._id === lead._id ? { ...o, item: { ...o.item, status: s } } : o));
      loadSummary();
      flash(`Marked as ${LEAD_STATUS[s].label}`);
    } catch (e) { flash(e.response?.data?.message || 'Could not update.'); }
  };
  const savePartner = async (item, body) => {
    try {
      const r = await api.patch(`/website-enquiries/partners/${item._id}`, body);
      const upd = (x) => (x._id === item._id ? r.data.item : x);
      setList((l) => ({ ...l, items: l.items.map(upd) }));
      setOpen((o) => (o && o.item._id === item._id ? { ...o, item: r.data.item } : o));
      loadSummary();
      flash(body.notes !== undefined ? 'Notes saved' : `Marked as ${PARTNER_STATUS[body.status].label}`);
    } catch (e) { flash(e.response?.data?.message || 'Could not update.'); }
  };

  const exportCsv = () => {
    const items = list.items || [];
    if (partners) {
      download(`partner-applications-${new Date().toISOString().slice(0, 10)}.csv`, toCsv([
        ['Date', 'Name', 'Mobile', 'Email', 'City', 'Profession', 'Status', 'About', 'Notes'],
        ...items.map((x) => [fmtWhen(x.createdAt), x.fullName, x.phone, x.email, x.city, x.profession, PARTNER_STATUS[x.status]?.label || x.status, x.about, x.notes]),
      ]));
    } else {
      const fieldKeys = [...new Set(items.flatMap((x) => Object.keys(x.formData || {})))];
      download(`website-enquiries-${new Date().toISOString().slice(0, 10)}.csv`, toCsv([
        ['Date', 'Form', 'Name', 'Phone', 'Email', 'City', 'Company / folio', 'Service', 'Status', ...fieldKeys.map(labelFor)],
        ...items.map((x) => [fmtWhen(x.createdAt), formName(x.source), x.name, x.phone, x.email, x.city, x.company, x.serviceInterest, LEAD_STATUS[x.status]?.label || x.status, ...fieldKeys.map((k) => (x.formData || {})[k])]),
      ]));
    }
  };

  const chips = useMemo(() => {
    const forms = (summary?.forms || []).slice().sort((a, b) => b.count - a.count);
    return [
      { key: '', label: 'All website forms', count: summary?.total, icon: Inbox },
      ...forms.map((f) => ({ key: f.source.startsWith('Website · older') ? 'legacy' : f.source, label: formName(f.source), count: f.count, badge: f.unhandled })),
      { key: 'partners', label: 'Become Associate applications', count: summary?.partners, badge: summary?.partnersPending, icon: UserPlus },
    ];
  }, [summary]);

  const statusMap = partners ? PARTNER_STATUS : LEAD_STATUS;

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Website Enquiries</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Everyone who filled a form on the website, which form they used and exactly what they entered.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => { loadSummary(); load(1); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"><RefreshCw size={15} />Refresh</button>
          <button type="button" onClick={exportCsv} disabled={!list.items?.length} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"><Download size={15} />Export CSV</button>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {[['Website leads', summary?.total], ['New in last 24 hours', summary?.newToday], ['Partner applications waiting', summary?.partnersPending]].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k}</div>
            <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{v ?? '…'}</div>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {chips.map((c) => (
          <button key={c.key || 'all'} type="button" onClick={() => { setForm(c.key); setStatus(''); }}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${form === c.key ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'}`}>
            {c.icon && <c.icon size={15} />}{c.label}
            <span className={`rounded-full px-2 text-xs ${form === c.key ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>{c.count ?? '…'}</span>
            {c.badge > 0 && <span className="rounded-full bg-amber-400 px-1.5 text-[11px] font-bold text-amber-950" title="Not handled yet">{c.badge} new</span>}
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, email, company…" />
        </label>
        <select className={inputCls.replace('w-full ', 'w-auto ')} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {Object.entries(statusMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        {!list.items && <div className="flex items-center justify-center gap-2 p-10 text-slate-500"><Loader2 size={18} className="animate-spin" />Loading…</div>}
        {list.items && !list.items.length && <div className="p-10 text-center text-sm text-slate-500">{query || status ? 'Nothing matches.' : 'No submissions from this form yet.'}</div>}
        {list.items?.map((x) => {
          const name = partners ? x.fullName : x.name;
          const extra = partners ? [x.profession, x.city].filter(Boolean).join(' · ') : [x.company, x.serviceInterest].filter(Boolean).join(' · ');
          return (
            <button key={x._id} type="button" onClick={() => setOpen({ kind: partners ? 'partner' : 'lead', item: x })}
              className="flex w-full flex-wrap items-center gap-4 border-b border-slate-100 px-4 py-3 text-left last:border-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">{partners ? <Users size={17} /> : <Inbox size={17} />}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-slate-900 dark:text-white">{name}</b>
                  <Pill map={statusMap} value={x.status} />
                  {!partners && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{formName(x.source)}</span>}
                </div>
                <small className="text-slate-500 dark:text-slate-400">{[x.phone, x.email].filter(Boolean).join(' · ')}</small>
                {extra && <p className="truncate text-sm text-slate-600 dark:text-slate-300">{extra}</p>}
              </div>
              <span className="text-xs text-slate-500">{fmtWhen(x.createdAt)}</span>
            </button>
          );
        })}
      </div>
      {list.items && list.page < list.pages && (
        <div className="mt-4 text-center">
          <button type="button" disabled={loadingMore} onClick={async () => { setLoadingMore(true); await load(list.page + 1, true); setLoadingMore(false); }}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200">{loadingMore ? 'Loading…' : `Show more (${list.total - list.items.length} left)`}</button>
        </div>
      )}
      {list.items && <p className="mt-3 text-xs text-slate-400">Showing {list.items.length} of {list.total}. The list refreshes every minute.</p>}

      {open?.kind === 'lead' && <LeadDetail lead={open.item} onClose={() => setOpen(null)} onStatus={setLeadStatus} />}
      {open?.kind === 'partner' && <PartnerDetail item={open.item} onClose={() => setOpen(null)} onSave={savePartner} />}
      {toast && <div className="fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl">{toast}</div>}
    </div>
  );
}
