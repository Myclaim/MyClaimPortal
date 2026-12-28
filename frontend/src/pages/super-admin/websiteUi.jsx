/* Small pieces shared by the Media, Blogs and Website Content pages of the Super Admin portal. */
import { useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { uploadPicture } from '../../components/editor/uploadPicture';

export const inputCls = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100';
export const labelCls = 'mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400';
export const iconBtn = 'rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800';
export const errorText = (e, fallback) => e.response?.data?.message || fallback;

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className={labelCls}>{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

// Picture upload button. maxSide: the longest side in pixels the picture is shrunk to.
export function PictureField({ image, onChange, label, hint, maxSide }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const pick = async (file) => {
    if (!file) return;
    setBusy(true); setMsg('');
    try { onChange(await uploadPicture(file, maxSide)); } catch (e) { setMsg(e.response?.data?.message || e.message); }
    setBusy(false);
  };
  return (
    <div>
      <span className={labelCls}>{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 focus-within:ring-2 focus-within:ring-emerald-500 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}{image ? 'Change picture' : 'Upload picture'}
          <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
        </label>
        {image && <button type="button" onClick={() => onChange('')} className="rounded-xl px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">Remove</button>}
      </div>
      <span role="alert" className="mt-1 block text-xs text-red-600">{msg}</span>
      <span className="mt-1 block text-xs text-slate-400">{hint}</span>
    </div>
  );
}
