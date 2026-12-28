/*
 * Full articles written in the portal editor (Super Admin → Media) are stored
 * as HTML. cleanRichHtml() rebuilds that HTML from a short list of allowed tags
 * and attributes, so nothing else (scripts, event handlers, odd links) can ever
 * reach a public page.
 */
import api from '../../../services/api';

const UPLOADED = '/site-content/media-image/';

// Uploaded pictures are saved as a path, so they work on every server.
export const mediaImageUrl = (src) => (src && src.startsWith(UPLOADED) ? api.defaults.baseURL + src : src || '');
export const toStoredHtml = (html) => html.split(api.defaults.baseURL + UPLOADED).join(UPLOADED);

const TAGS = new Set(['P', 'BR', 'HR', 'H1', 'H2', 'H3', 'H4', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'SUB', 'SUP', 'MARK', 'SPAN', 'A', 'UL', 'OL', 'LI',
  'BLOCKQUOTE', 'CODE', 'PRE', 'IMG', 'TABLE', 'COLGROUP', 'COL', 'THEAD', 'TBODY', 'TR', 'TH', 'TD']);
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'MATH', 'TITLE', 'TEXTAREA', 'SELECT']);
const STYLES = ['font-size', 'font-family', 'color', 'background-color', 'text-align', 'width', 'min-width'];

function copyInto(from, to) {
  from.childNodes.forEach((n) => {
    if (n.nodeType === 3) { to.appendChild(document.createTextNode(n.nodeValue)); return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName.toUpperCase();
    if (DROP.has(tag)) return;
    if (!TAGS.has(tag)) { copyInto(n, to); return; } // unknown wrapper: keep its text
    const el = document.createElement(tag);
    if (n.style) {
      STYLES.forEach((p) => {
        const v = n.style.getPropertyValue(p);
        if (v && !/url\(|expression/i.test(v)) el.style.setProperty(p, v);
      });
    }
    if (tag === 'A') {
      const href = (n.getAttribute('href') || '').trim();
      if (/^(https?:\/\/|mailto:|tel:)/i.test(href)) {
        el.setAttribute('href', href);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      }
    }
    if (tag === 'IMG') {
      const src = mediaImageUrl((n.getAttribute('src') || '').trim());
      if (!/^https?:\/\//i.test(src)) return;
      el.setAttribute('src', src);
      el.setAttribute('alt', n.getAttribute('alt') || '');
      el.setAttribute('loading', 'lazy');
      el.setAttribute('referrerpolicy', 'no-referrer');
    }
    ['colspan', 'rowspan', 'start'].forEach((a) => { if (/^\d{1,3}$/.test(n.getAttribute(a) || '')) el.setAttribute(a, n.getAttribute(a)); });
    copyInto(n, el);
    if (tag === 'TABLE') { // wide tables scroll sideways on phones
      const box = document.createElement('div');
      box.className = 'tablebox';
      box.appendChild(el);
      to.appendChild(box);
    } else to.appendChild(el);
  });
}

export function cleanRichHtml(html) {
  const doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  const out = document.createElement('div');
  copyInto(doc.body, out);
  return out.innerHTML;
}
