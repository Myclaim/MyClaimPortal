/*
 * Real-phone status bar for every phone mockup on the public site:
 * live clock on the left, cellular signal + Wi-Fi + battery on the right.
 *
 * The clock uses the visitor's own device time zone, so someone in India sees
 * IST and someone in the USA sees their local time. 12-hour format, shown the
 * way an iPhone shows it (e.g. "4:07"); the full time with AM/PM is in the
 * tooltip. It re-checks every second, so the minute flips exactly on time.
 *
 * Battery shows the visitor's real battery level where the browser exposes it
 * (Chrome / Android); elsewhere it shows a full battery.
 */
import './phoneStatusBar.css';

const SIGNAL = '<svg class="mci-sb-sig" viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>';
const WIFI = '<svg class="mci-sb-wifi" viewBox="0 0 16 12" aria-hidden="true"><path d="M8 12 5.6 9.4a3.4 3.4 0 0 1 4.8 0z"/><path d="M3.4 7.2a6.5 6.5 0 0 1 9.2 0l1.6-1.7a8.9 8.9 0 0 0-12.4 0z" opacity=".95"/><path d="M.2 4.1a11 11 0 0 1 15.6 0L16 3.9 14.4 2.3a13.2 13.2 0 0 0-12.8 0L0 3.9z" opacity=".95"/></svg>';
const battery = (level) => {
  const w = Math.max(2, Math.round(19 * level));
  const fill = level <= 0.2 ? '#FF3B30' : 'currentColor';
  return `<svg class="mci-sb-bat" viewBox="0 0 27 13" aria-hidden="true"><rect x=".6" y=".6" width="23" height="11.8" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.1" opacity=".38"/><rect x="2.4" y="2.4" width="${w}" height="8.2" rx="2.1" fill="${fill}"/><path d="M25.2 4.6v3.8a2 2 0 0 0 0-3.8z" opacity=".4"/></svg>`;
};

const shortFmt = () => new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', hour12: true });
const longFmt = () => new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short' });

// "4:07 PM" -> "4:07" (iPhone status bars leave out AM/PM)
function phoneTime(date, fmt) {
  return fmt.formatToParts(date).filter((p) => p.type === 'hour' || p.type === 'minute' || (p.type === 'literal' && p.value.trim() === ':')).map((p) => p.value).join('');
}

const barHTML = (level) => `<span class="mci-sb-time"></span><span class="mci-sb-icons">${SIGNAL}${WIFI}<span class="mci-sb-batw">${battery(level)}</span></span>`;

/*
 * Adds a status bar to every phone mockup inside `root`:
 *  - .phone .screen  (home hero iPhone)          -> overlay beside the Dynamic Island
 *  - .dev .scr       (solutions / associate)     -> overlay beside the island
 *  - .esb            (home "MyClaim experience") -> replaces the static "9:41" bar
 * Returns a cleanup function.
 */
export function mountStatusBars(root) {
  if (!root) return () => {};
  let level = 1;
  const bars = [];

  root.querySelectorAll('.phone .screen, .dev .scr').forEach((screen) => {
    if (screen.querySelector(':scope > .mci-sb')) return;
    const el = document.createElement('div');
    el.className = 'mci-sb' + (screen.classList.contains('scr') ? ' mci-sb--dev' : ' mci-sb--hero');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = barHTML(level);
    screen.prepend(el);
    bars.push(el);
  });
  root.querySelectorAll('.esb').forEach((el) => {
    el.classList.add('mci-sb', 'mci-sb--flow');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = barHTML(level);
    bars.push(el);
  });
  if (!bars.length) return () => {};

  let fmt = shortFmt();
  let lfmt = longFmt();
  let last = '';
  const tick = () => {
    const now = new Date();
    const t = phoneTime(now, fmt);
    if (t === last) return;
    last = t;
    const full = lfmt.format(now);
    bars.forEach((b) => {
      const s = b.querySelector('.mci-sb-time');
      s.textContent = t;
      s.title = full;
    });
  };
  tick();
  const timer = window.setInterval(tick, 1000);
  // time zone can change (travel, settings): rebuild the formatters when the tab comes back
  const onVis = () => { if (!document.hidden) { fmt = shortFmt(); lfmt = longFmt(); last = ''; tick(); } };
  document.addEventListener('visibilitychange', onVis);

  let batt = null;
  const drawBattery = () => {
    level = batt ? batt.level : 1;
    bars.forEach((b) => { const w = b.querySelector('.mci-sb-batw'); if (w) w.innerHTML = battery(level); });
  };
  if (navigator.getBattery) {
    navigator.getBattery().then((b) => {
      if (!bars.length) return;
      batt = b;
      drawBattery();
      b.addEventListener('levelchange', drawBattery);
    }).catch(() => {});
  }

  return () => {
    window.clearInterval(timer);
    document.removeEventListener('visibilitychange', onVis);
    if (batt) batt.removeEventListener('levelchange', drawBattery);
    bars.splice(0).forEach((b) => { if (!b.classList.contains('esb')) b.remove(); });
  };
}
