/*
 * Super Admin → Media.
 * Press / media coverage cards for the public /media page. Paste an article's
 * link and its picture, headline and short text are filled in; an optional full
 * article can be written in the Word-style box and opens as its own page.
 * Backed by /api/site-content/admin/media (backend/routes/siteContentRoutes.js).
 */
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Eye, EyeOff, ExternalLink, X, Search, Loader2, Link2, Upload, FileText } from 'lucide-react';
import api from '../../services/api';
import { Field, errorText, iconBtn, inputCls, labelCls } from './websiteUi';
import MediaCard from '../landing/media/MediaCard';
import { uploadPicture } from '../../components/editor/uploadPicture';
import RichTextEditor from '../../components/editor/RichTextEditor';
import { cleanRichHtml, mediaImageUrl, toStoredHtml } from '../landing/shared/richText';

const API = '/site-content/admin/media';
const today = () => new Date().toISOString().slice(0, 10);
const EMPTY = { title: '', summary: '', source: '', url: '', image: '', date: today(), body: '', status: 'draft' };
const isLink = (s) => /^https?:\/\/\S+\.\S+/i.test(s.trim());

function Editor({ initial, onClose, onSaved }) {
  const [f, setF] = useState(() => ({ ...EMPTY, ...initial, date: initial?.date ? initial.date.slice(0, 10) : today() }));
  const [startBody] = useState(() => cleanRichHtml(initial?.body || ''));
  const [dirty, setDirty] = useState(false);
  const [reading, setReading] = useState(false);
  const [readMsg, setReadMsg] = useState(null); // { ok, text }
  const [uploading, setUploading] = useState(false);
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

  const readLink = async (url) => {
    if (!isLink(url)) { setReadMsg({ text: 'Please paste a full link, starting with https://' }); return; }
    setReading(true); setReadMsg(null);
    try {
      const { preview: p } = (await api.post(`${API}/preview`, { url: url.trim() }, { timeout: 30000 })).data;
      set({ title: p.title, summary: p.summary, source: p.source, image: p.image, ...(p.date ? { date: p.date.slice(0, 10) } : {}) });
      setReadMsg({ ok: true, text: p.image ? 'Done. Check the preview and change anything you like.' : 'Done, but no picture was found. Please upload one.' });
    } catch (e) {
      setReadMsg({ text: errorText(e, 'This link could not be read. Please fill in the details yourself.') });
    }
    setReading(false);
  };
  const onPaste = (e) => {
    const text = e.clipboardData.getData('text').trim();
    if (!isLink(text) || f.title.trim()) return; // never overwrite typed details without a click
    e.preventDefault();
    set({ url: text });
    readLink(text);
  };
  const onPicture = async (file) => {
    if (!file) return;
    setUploading(true); setError('');
    try { set({ image: await uploadPicture(file) }); } catch (e) { setError(errorText(e, e.message)); }
    setUploading(false);
  };

  const save = async (status) => {
    if (!f.title.trim()) { setError('Please enter the headline.'); return; }
    if (f.url.trim() && !isLink(f.url)) { setError('The article link must start with http:// or https://'); return; }
    if (status === 'published' && !f.url.trim() && !f.body) { setError('Add the article link or write the full article, so the card has something to open.'); return; }
    setSaving(true); setError('');
    const body = { ...f, url: f.url.trim(), date: f.date || today(), body: toStoredHtml(f.body), status };
    try {
      const r = initial?._id ? await api.put(`${API}/${initial._id}`, body) : await api.post(API, body);
      onSaved(r.data.item, status);
    } catch (e) {
      setError(errorText(e, 'Could not save. Please try again.'));
      setSaving(false);
    }
  };

  // rendered on <body>, above the portal's own mobile header
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex justify-end bg-slate-900/40 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-label="Media article" className="flex h-full w-full max-w-6xl flex-col bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{initial?._id ? 'Edit media' : 'Add media'}</h2>
          <button type="button" onClick={close} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close"><X size={20} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                <span className={labelCls}>Article link</span>
                <div className="flex flex-wrap gap-2">
                  <input aria-label="Article link" className={`${inputCls} min-w-[200px] flex-1`} style={{ width: 'auto' }} value={f.url} onPaste={onPaste} onChange={(e) => set({ url: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!reading) readLink(f.url); } }} placeholder="Paste the news article’s link here" />
                  <button type="button" disabled={reading || !f.url.trim()} onClick={() => readLink(f.url)} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
                    {reading ? <Loader2 size={16} className="animate-spin" /> : <Link2 size={16} />}{reading ? 'Reading…' : 'Get details'}
                  </button>
                </div>
                <p role="status" className={`mt-2 text-xs ${readMsg && !readMsg.ok ? 'text-red-600 dark:text-red-300' : 'text-emerald-800 dark:text-emerald-200'}`}>
                  {readMsg ? readMsg.text : 'The picture, headline and short text are filled in from the link.'}
                </p>
              </div>
              <Field label="Headline *"><input className={inputCls} maxLength={300} value={f.title} onChange={(e) => set({ title: e.target.value })} /></Field>
              <Field label="Short text" hint="Shown under the headline on the card."><textarea className={inputCls} rows={3} maxLength={1000} value={f.summary} onChange={(e) => set({ summary: e.target.value })} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Published by"><input className={inputCls} maxLength={120} value={f.source} onChange={(e) => set({ source: e.target.value })} placeholder="e.g. Mint" /></Field>
                <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={(e) => set({ date: e.target.value })} /></Field>
              </div>
              <div>
                <span className={labelCls}>Picture</span>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 focus-within:ring-2 focus-within:ring-emerald-500 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
                    {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}{f.image ? 'Change picture' : 'Upload picture'}
                    <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => { onPicture(e.target.files[0]); e.target.value = ''; }} />
                  </label>
                  {f.image && <button type="button" onClick={() => set({ image: '' })} className="rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">Remove</button>}
                </div>
              </div>
            </div>
            <aside>
              <span className={labelCls}>Preview (click to open the link)</span>
              <MediaCard item={f} forceOriginal />
            </aside>
          </div>
          <div className="mt-6">
            <span className={labelCls}>Full article (optional)</span>
            <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">Write something here and the card opens this article on your website, with a button to the original. Leave it empty and the card opens the original link directly.</p>
            <RichTextEditor value={startBody} onChange={(body) => set({ body })} uploadImage={async (file) => mediaImageUrl(await uploadPicture(file))} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-700">
          <span role="alert" className="text-sm text-red-600">{error}</span>
          <div className="ml-auto flex gap-2">
            <button type="button" disabled={saving || uploading} onClick={() => save('draft')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">Save as draft</button>
            <button type="button" disabled={saving || uploading} onClick={() => save('published')} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
              {saving && <Loader2 size={16} className="animate-spin" />}Publish on website
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function WebsiteMedia() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null); // { item } or { item: null } for new
  const [toast, setToast] = useState('');
  const flash = (m) => { setToast(m); window.setTimeout(() => setToast(''), 3500); };

  const load = useCallback(() => api.get(API)
    .then((r) => { setItems(r.data.items); setError(''); })
    .catch((e) => { setItems((cur) => cur || []); setError(errorText(e, 'Could not load the media list.')); }), []);
  useEffect(() => { load(); }, [load]);

  const s = q.trim().toLowerCase();
  const shown = (items || []).filter((it) => !s || `${it.title} ${it.source} ${it.summary}`.toLowerCase().includes(s));

  const toggle = async (it) => {
    const status = it.status === 'published' ? 'draft' : 'published';
    try {
      const r = await api.put(`${API}/${it._id}`, { status });
      setItems((l) => l.map((x) => (x._id === it._id ? r.data.item : x)));
      flash(status === 'published' ? 'Published on the website' : 'Hidden from the website');
    } catch (e) { flash(errorText(e, 'Could not update.')); }
  };
  const remove = async (it) => {
    if (!window.confirm(`Delete “${it.title}”? It will be removed from the website. This cannot be undone.`)) return;
    try {
      await api.delete(`${API}/${it._id}`);
      setItems((l) => l.filter((x) => x._id !== it._id));
      flash('Deleted');
    } catch (e) { flash(errorText(e, 'Could not delete.')); }
  };
  const move = async (i, d) => {
    const list = [...items];
    [list[i], list[i + d]] = [list[i + d], list[i]];
    setItems(list);
    try { await api.post(`${API}/reorder`, { ids: list.map((x) => x._id) }); } catch (e) { flash(errorText(e, 'Could not change the order.')); load(); }
  };
  const onSaved = (item, status) => {
    setItems((l) => ((l || []).some((x) => x._id === item._id) ? l.map((x) => (x._id === item._id ? item : x)) : [item, ...(l || [])]));
    setEditing(null);
    flash(status === 'published' ? 'Published on the website' : 'Saved as draft');
  };

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Media</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">News and articles shown on the website’s Media Coverage page. Paste a link and the card is made for you.</p>
        </div>
        <a href="/media" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"><ExternalLink size={16} />View on website</a>
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-9`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search media…" aria-label="Search media" />
        </label>
        <button type="button" onClick={() => setEditing({ item: null })} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"><Plus size={16} />Add media</button>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        {!items && <div className="flex items-center justify-center gap-2 p-10 text-slate-500"><Loader2 size={18} className="animate-spin" />Loading…</div>}
        {items && !shown.length && <div className="p-10 text-center text-sm text-slate-500">{s ? 'Nothing matches your search.' : 'No media yet. Click “Add media” and paste an article’s link.'}</div>}
        {shown.map((it) => {
          const i = items.indexOf(it);
          const live = it.status === 'published';
          return (
            <div key={it._id} className="flex flex-wrap items-start gap-4 border-b border-slate-100 p-4 last:border-0 dark:border-slate-800">
              {!s && (
                <div className="flex flex-col">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30" aria-label="Move up"><ArrowUp size={16} /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30" aria-label="Move down"><ArrowDown size={16} /></button>
                </div>
              )}
              <span className="h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-emerald-50 dark:bg-slate-800">
                {it.image && <img src={mediaImageUrl(it.image)} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
              </span>
              <div className="min-w-0 flex-1 basis-48">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-slate-900 dark:text-white">{it.title}</b>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${live ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>{live ? 'Live' : 'Draft'}</span>
                  {it.body && <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"><FileText size={12} />Full article</span>}
                </div>
                <small className="text-slate-500 dark:text-slate-400">{[it.source, new Date(it.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })].filter(Boolean).join(' · ')}</small>
                {it.summary && <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{it.summary}</p>}
              </div>
              <div className="ml-auto flex items-center gap-1">
                {it.url && <a href={it.url} target="_blank" rel="noopener noreferrer" title="Open the original" aria-label="Open the original" className={iconBtn}><ExternalLink size={18} /></a>}
                <button type="button" onClick={() => toggle(it)} title={live ? 'Hide from website' : 'Publish'} aria-label={live ? 'Hide from website' : 'Publish'} className={iconBtn}>{live ? <EyeOff size={18} /> : <Eye size={18} />}</button>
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
