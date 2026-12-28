/*
 * Super Admin → Blogs.
 * Add, edit, schedule and publish the blogs on the public Blog page
 * (/resources). The text is written in the Word-style box.
 * Backed by /api/site-content/admin/posts (backend/routes/siteContentRoutes.js).
 */
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Pencil, Trash2, Eye, EyeOff, ExternalLink, X, Search, Loader2, Upload, Sparkles } from 'lucide-react';
import api from '../../services/api';
import RichTextEditor from '../../components/editor/RichTextEditor';
import { uploadPicture } from '../../components/editor/uploadPicture';
import { POST_THEMES, clearSiteContentCache } from '../landing/shared/siteContent';
import { cleanRichHtml, mediaImageUrl, toStoredHtml } from '../landing/shared/richText';
import { Field, errorText, iconBtn, inputCls, labelCls } from './websiteUi';

const API = '/site-content/admin/posts';
const today = () => new Date().toISOString().slice(0, 10);
const fmtDay = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const EMPTY = { title: '', slug: '', company: '', ticker: '', amount: '', image: '', theme: 'blue', date: today(), intro: '', body: '', status: 'draft' };
const isScheduled = (it) => it.status === 'published' && new Date(it.date) > new Date();
const newestFirst = (list) => [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

// Older blogs and AI drafts come as sections (heading, text, bullets): turn them into text for the editor.
const esc = (s) => String(s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const sectionsToHtml = (sections = []) => sections.map((s) => [
  s.heading && `<h2>${esc(s.heading)}</h2>`,
  ...String(s.body || '').split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`),
  s.bullets?.length && `<ul>${s.bullets.map((b) => `<li><p>${esc(b)}</p></li>`).join('')}</ul>`,
].filter(Boolean).join('')).join('');

function PostCover({ f }) {
  if (f.image) return <img src={mediaImageUrl(f.image)} alt="" className="aspect-[16/10] w-full rounded-2xl object-cover" />;
  const [c1, c2] = POST_THEMES[f.theme] || POST_THEMES.blue;
  return (
    <div className="relative overflow-hidden rounded-2xl p-5 text-white" style={{ background: `linear-gradient(160deg, ${c2}, ${c1} 55%, #0b1020)` }}>
      <span className="rounded-full border border-white/30 bg-white/10 px-2.5 py-1 text-[10px] font-bold tracking-widest">{f.ticker ? `${f.ticker.toUpperCase()} · IEPF` : 'IEPF'}</span>
      <div className="mt-8 min-h-10 font-serif text-4xl font-extrabold">{f.amount && <>₹{f.amount}<small className="ml-1 text-base font-semibold opacity-80">Cr</small></>}</div>
      <div className="text-sm opacity-90">{f.company}</div>
    </div>
  );
}

/* ---------- "Draft with AI" (blogs) ---------- */
let aiStatus = null; // { available } once checked
function AIDraftBox({ f, onDraft }) {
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
  const hasText = f.title.trim() || f.intro.trim() || f.body;
  const run = async () => {
    if (!f.company.trim() && !notes.trim()) { setMsg('Enter the company above or a few notes first.'); return; }
    if (hasText && !window.confirm('Replace the current title, intro and text with an AI draft?')) return;
    setBusy(true); setMsg('');
    try {
      const r = await api.post('/site-content/admin/ai-draft', { company: f.company, ticker: f.ticker, amount: f.amount, notes }, { timeout: 180000 });
      const d = r.data.draft;
      onDraft(d);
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

function PictureField({ f, set }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const pick = async (file) => {
    if (!file) return;
    setBusy(true); setMsg('');
    try { set({ image: await uploadPicture(file) }); } catch (e) { setMsg(e.response?.data?.message || e.message); }
    setBusy(false);
  };
  return (
    <div>
      <span className={labelCls}>Blog picture (optional)</span>
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 focus-within:ring-2 focus-within:ring-emerald-500 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}{f.image ? 'Change picture' : 'Upload picture'}
          <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
        </label>
        {f.image && <button type="button" onClick={() => set({ image: '' })} className="rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">Remove</button>}
      </div>
      <span role="alert" className="mt-1 block text-xs text-red-600">{msg}</span>
      <span className="mt-1 block text-xs text-slate-400">Shown on the left of the blog list. Without a picture, the coloured cover below is used.</span>
    </div>
  );
}

function Editor({ initial, onClose, onSaved }) {
  const [f, setF] = useState(() => ({
    ...EMPTY, ...initial,
    date: initial?.date ? initial.date.slice(0, 10) : today(),
    body: initial?.body ? cleanRichHtml(initial.body) : sectionsToHtml(initial?.sections),
  }));
  const [text, setText] = useState({ key: 0, html: f.body }); // what the text box starts with
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (patch) => { setDirty(true); setF((cur) => ({ ...cur, ...patch })); };

  const close = useCallback(() => {
    if (!dirty || window.confirm('Close without saving your changes?')) onClose();
  }, [dirty, onClose]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  const onDraft = (d) => {
    const html = sectionsToHtml(d.sections);
    set({ title: d.title, intro: d.intro, body: html });
    setText((t) => ({ key: t.key + 1, html }));
  };

  const save = async (status) => {
    if (!f.title.trim()) { setError('Please enter the blog title.'); return; }
    if (!f.intro.trim()) { setError('Please write the intro paragraph.'); return; }
    setSaving(true); setError('');
    const data = { ...f, date: f.date || today(), body: toStoredHtml(f.body), sections: [], status };
    try {
      const r = initial?._id ? await api.put(`${API}/${initial._id}`, data) : await api.post(API, data);
      onSaved(r.data.item);
    } catch (e) {
      setError(errorText(e, 'Could not save. Please try again.'));
      setSaving(false);
    }
  };

  // rendered on <body>, above the portal's own mobile header
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex justify-end bg-slate-900/40 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-label="Blog" className="flex h-full w-full max-w-6xl flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{initial?._id ? 'Edit blog' : 'Add blog'}</h2>
          <button type="button" onClick={close} className={iconBtn} aria-label="Close"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-4">
              <Field label="Title *"><input className={inputCls} value={f.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. How to recover HDFC Bank unclaimed shares from IEPF" /></Field>
              <Field label="Intro *" hint="The first paragraph. Also shown in the blog list."><textarea className={inputCls} rows={4} value={f.intro} onChange={(e) => set({ intro: e.target.value })} /></Field>
              <PictureField f={f} set={set} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Publish date" hint="A future date schedules the blog: it goes live on that day.">
                  <input type="date" className={inputCls} value={f.date} onChange={(e) => set({ date: e.target.value })} />
                </Field>
                <Field label="Web address" hint="Made from the title if left empty.">
                  <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 pl-3 text-sm text-slate-400 dark:border-slate-600 dark:bg-slate-800">
                    /resources/<input className="w-full bg-transparent px-1 py-2 text-slate-900 outline-none dark:text-slate-100" value={f.slug} onChange={(e) => set({ slug: e.target.value })} placeholder="hdfc-bank-iepf" />
                  </div>
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Company"><input className={inputCls} value={f.company} onChange={(e) => set({ company: e.target.value })} placeholder="HDFC Bank" /></Field>
                <Field label="NSE ticker"><input className={inputCls} value={f.ticker} onChange={(e) => set({ ticker: e.target.value.toUpperCase() })} placeholder="HDFCBANK" /></Field>
                <Field label="Amount (₹ Cr)"><input className={inputCls} value={f.amount} onChange={(e) => set({ amount: e.target.value })} placeholder="1,700" /></Field>
              </div>
              {!f.image && (
                <div>
                  <span className={labelCls}>Cover colour</span>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(POST_THEMES).map(([k, [c1, c2]]) => (
                      <button key={k} type="button" onClick={() => set({ theme: k })} aria-label={k} aria-pressed={f.theme === k}
                        className={`h-9 w-9 rounded-full ring-offset-2 ${f.theme === k ? 'ring-2 ring-emerald-500' : ''}`}
                        style={{ background: `linear-gradient(135deg, ${c2}, ${c1})` }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <aside className="space-y-4">
              <div>
                <span className={labelCls}>Preview</span>
                <div className="space-y-3 rounded-2xl border border-slate-200 p-3 dark:border-slate-700">
                  <PostCover f={f} />
                  <b className="block text-sm text-slate-900 dark:text-white">{f.title || 'Blog title'}</b>
                  <p className="line-clamp-4 text-xs text-slate-500">{f.intro || 'Intro paragraph…'}</p>
                </div>
              </div>
              <AIDraftBox f={f} onDraft={onDraft} />
            </aside>
          </div>
          <div className="mt-6">
            <span className={labelCls}>Full blog</span>
            <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">Shown below the intro. Use “Heading” for each part: headings also make the “On this page” list. If this is empty, the website shows the standard “How to claim from IEPF” guide.</p>
            <RichTextEditor key={text.key} value={text.html} onChange={(body) => set({ body })} uploadImage={async (file) => mediaImageUrl(await uploadPicture(file))} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-700">
          <span role="alert" className="text-sm text-red-600">{error}</span>
          <div className="ml-auto flex gap-2">
            <button type="button" disabled={saving} onClick={() => save('draft')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">Save as draft</button>
            <button type="button" disabled={saving} onClick={() => save('published')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
              {saving && <Loader2 size={16} className="animate-spin" />}{f.date > today() ? 'Schedule' : 'Publish on website'}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function WebsiteBlogs() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // { item } or { item: null } for new
  const [toast, setToast] = useState('');
  const flash = (m) => { setToast(m); window.setTimeout(() => setToast(''), 3500); };

  useEffect(() => {
    api.get(API)
      .then((r) => setItems(newestFirst(r.data.items)))
      .catch((e) => { setItems([]); setError(errorText(e, 'Could not load the blogs.')); });
  }, []);

  const s = q.trim().toLowerCase();
  const shown = (items || []).filter((it) => !s || `${it.title} ${it.company} ${it.intro}`.toLowerCase().includes(s));

  const toggle = async (it) => {
    const status = it.status === 'published' ? 'draft' : 'published';
    try {
      const r = await api.put(`${API}/${it._id}`, { status });
      setItems((l) => l.map((x) => (x._id === it._id ? r.data.item : x)));
      clearSiteContentCache();
      flash(status === 'draft' ? 'Hidden from the website' : isScheduled(r.data.item) ? 'Scheduled' : 'Published on the website');
    } catch (e) { flash(errorText(e, 'Could not update.')); }
  };
  const remove = async (it) => {
    if (!window.confirm(`Delete “${it.title}”? It will be removed from the website. This cannot be undone.`)) return;
    try {
      await api.delete(`${API}/${it._id}`);
      setItems((l) => l.filter((x) => x._id !== it._id));
      clearSiteContentCache();
      flash('Deleted');
    } catch (e) { flash(errorText(e, 'Could not delete.')); }
  };
  const onSaved = (item) => {
    setItems((l) => newestFirst([item, ...(l || []).filter((x) => x._id !== item._id)]));
    setEditing(null);
    clearSiteContentCache();
    flash(item.status === 'draft' ? 'Saved as draft' : isScheduled(item) ? 'Scheduled' : 'Published on the website');
  };

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Blogs</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Blogs on the website’s Blog page. The newest one, by publish date, shows first.</p>
        </div>
        <a href="/resources" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"><ExternalLink size={16} />View on website</a>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search blogs…" aria-label="Search blogs" />
        </label>
        <button type="button" onClick={() => setEditing({ item: null })} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"><Plus size={16} />Add blog</button>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        {!items && <div className="flex items-center justify-center gap-2 p-10 text-slate-500"><Loader2 size={18} className="animate-spin" />Loading…</div>}
        {items && !shown.length && <div className="p-10 text-center text-sm text-slate-500">{s ? 'Nothing matches your search.' : 'No blogs yet. Click “Add blog” to write the first one.'}</div>}
        {shown.map((it) => {
          const published = it.status === 'published';
          const [c1, c2] = POST_THEMES[it.theme] || POST_THEMES.blue;
          const badge = isScheduled(it) ? ['Scheduled', 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300']
            : published ? ['Live', 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300']
              : ['Draft', 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'];
          return (
            <div key={it._id} className="flex flex-wrap items-start gap-4 border-b border-slate-100 p-4 last:border-0 dark:border-slate-800">
              <span className="h-16 w-28 shrink-0 overflow-hidden rounded-lg" style={{ background: `linear-gradient(135deg, ${c2}, ${c1})` }}>
                {it.image && <img src={mediaImageUrl(it.image)} alt="" className="h-full w-full object-cover" />}
              </span>
              <div className="min-w-0 flex-1 basis-48">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-slate-900 dark:text-white">{it.title}</b>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge[1]}`}>{badge[0]}</span>
                </div>
                <small className="text-slate-500 dark:text-slate-400">{[it.company, fmtDay(it.date)].filter(Boolean).join(' · ')}</small>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{it.intro}</p>
              </div>
              <div className="ml-auto flex items-center gap-1">
                {published && !isScheduled(it) && <a href={`/resources/${it.slug}`} target="_blank" rel="noopener noreferrer" title="Open on website" aria-label="Open on website" className={iconBtn}><ExternalLink size={18} /></a>}
                <button type="button" onClick={() => toggle(it)} title={published ? 'Hide from website' : 'Publish'} aria-label={published ? 'Hide from website' : 'Publish'} className={iconBtn}>{published ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                <button type="button" onClick={() => setEditing({ item: it })} title="Edit" aria-label="Edit" className={iconBtn}><Pencil size={18} /></button>
                <button type="button" onClick={() => remove(it)} title="Delete" aria-label="Delete" className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"><Trash2 size={18} /></button>
              </div>
            </div>
          );
        })}
      </div>
      {editing && <Editor initial={editing.item} onClose={() => setEditing(null)} onSaved={onSaved} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xl">{toast}</div>}
    </div>
  );
}
