/*
 * Swaps the English text of a public page for another language, in place.
 * The page scripts keep writing English; a MutationObserver translates each new
 * piece before it is painted. Form values are never touched, so the portal always
 * receives the same (English) options whatever language the visitor reads.
 */
// .mci-rich: blogs and articles written in the portal
const SKIP = 'script,style,textarea,[data-no-tr],.mci-rich,#tyw';
const ATTRS = ['placeholder', 'data-ok', 'aria-label'];
const norm = (s) => s.replace(/\s+/g, ' ').trim();

export function translateInside(box, dict) {
  const own = (map, k) => (Object.prototype.hasOwnProperty.call(map, k) ? map[k] : undefined);
  const find = (s) => {
    const hit = own(dict.text, s);
    if (hit !== undefined) return hit;
    for (const [re, make] of dict.patterns) { const m = s.match(re); if (m) return make(m); }
    return undefined;
  };

  const doText = (node) => {
    const raw = node.nodeValue;
    const key = norm(raw);
    if (!/[A-Za-z]/.test(key)) return;
    const to = find(key);
    const parent = node.parentElement;
    if (to === undefined || !parent || parent.closest(SKIP)) return;
    // an <option> without a value sends its text: keep sending the English one
    if (parent.tagName === 'OPTION' && !parent.hasAttribute('value')) parent.setAttribute('value', key);
    node.nodeValue = raw.match(/^\s*/)[0] + to + raw.match(/\s*$/)[0];
  };

  const doElement = (el) => {
    if (el.closest(SKIP)) return;
    ATTRS.forEach((a) => { const v = el.getAttribute(a); const to = v && find(norm(v)); if (to) el.setAttribute(a, to); });
    if (el.firstElementChild && /^(H[1-4]|SPAN)$/.test(el.tagName)) {
      const to = own(dict.html, norm(el.innerHTML));
      if (to !== undefined) el.innerHTML = to;
    }
  };

  const walk = (node) => {
    if (node.nodeType === 3) { doText(node); return; }
    if (node.nodeType !== 1) return;
    doElement(node);
    [...node.childNodes].forEach(walk);
  };

  walk(box);
  const mo = new MutationObserver((list) => list.forEach((m) => {
    if (m.type === 'characterData') doText(m.target); else m.addedNodes.forEach((n) => { if (n.isConnected) walk(n); });
  }));
  mo.observe(box, { childList: true, subtree: true, characterData: true });
  return () => mo.disconnect();
}
