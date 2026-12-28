/* Small pieces shared by the Media and Blogs pages of the Super Admin portal. */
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
