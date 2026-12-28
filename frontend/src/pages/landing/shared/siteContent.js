/*
 * Website content managed from the portal (Super Admin → Website Content):
 * reviews, blog posts and news, loaded from GET /api/site-content/public and
 * converted into the shapes the public page scripts already use.
 *
 * Pages render straight away with the last copy saved in this browser (or the
 * built-in content if there is none). When fresh content arrives and differs,
 * the page re-renders if the visitor is still near the top; otherwise the new
 * content shows on the next visit. If the API is down the built-in content
 * stays, so a page is never empty.
 */
import { useEffect, useState } from 'react';
import api from '../../../services/api';
import { mediaImageUrl } from './richText';

const CACHE_KEY = 'mci-site-content-v1';

// Cover colours offered in the blog editor (same pairs as the original covers).
export const POST_THEMES = {
  blue: ['#1F4FB8', '#5B8DF7'],
  navy: ['#123A7A', '#E2363F'],
  purple: ['#3B2A7A', '#8B6FE0'],
  orange: ['#8A2F12', '#E8833A'],
  teal: ['#0B4F7C', '#2BA3D8'],
  green: ['#0F5132', '#2DBE6C'],
  maroon: ['#5C1430', '#D9487A'],
  slate: ['#1E293B', '#64748B'],
};

// Review category keys used by the Reviews page filters.
export const REVIEW_CATEGORIES = {
  iepf: 'IEPF Claims',
  demat: 'Demat of Physical Shares',
  nri: 'NRI Assistance',
  legal: 'Legal Heir Support',
  dup: 'Duplicate Share Certificates',
  her: 'Hereditary Claims',
  tr: 'Share Transfer',
  un: 'Unclaimed Assets',
};

export const initials = (name = '') => name
  .replace(/^(Dr\.|CA|CS|Adv\.|Advocate|Mr\.|Mrs\.|Ms\.)\s+/i, '')
  .split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase()).slice(0, 2).join('');

// Round picture on the review cards: the photo if there is one, else the initials.
const attr = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const avatar = (ini, img) => `<span class="av" style="position:relative;overflow:hidden">${attr(ini)}${img
  ? `<img src="${attr(img)}" alt="" loading="lazy" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%">` : ''}</span>`;

const isoDay = (d) => {
  const t = d ? new Date(d) : new Date();
  return Number.isNaN(t.getTime()) ? new Date().toISOString().slice(0, 10) : t.toISOString().slice(0, 10);
};

// API response -> the arrays the page scripts expect.
export function adaptSiteContent(data) {
  if (!data) return null;
  const reviews = (data.reviews || []).map((r) => ({
    n: r.name,
    r: r.role || '',
    c: r.kind === 'partner' ? ['pt', ...(r.categories || [])] : (r.categories && r.categories.length ? r.categories : ['un']),
    k: r.caseLabel || '',
    f: r.featured ? 1 : 0,
    q: r.quote,
    img: mediaImageUrl(r.image),
    home: !!r.showOnHome,
  }));
  const asTestimonial = (x) => [x.q, initials(x.n), x.n, x.r, x.k, x.img];
  // home shows the top 3 in portal order; a new review is added at the top, so it shows first
  const homeClient = reviews.filter((x) => x.home && x.c[0] !== 'pt').slice(0, 3);
  const homePartner = reviews.filter((x) => x.home && x.c[0] === 'pt').slice(0, 3);
  // featured reviews lead the Reviews page (the first one is its big card)
  reviews.sort((a, b) => b.f - a.f);
  const posts = (data.posts || []).map((p) => {
    const [c1, c2] = POST_THEMES[p.theme] || POST_THEMES.blue;
    return {
      id: p.slug,
      co: p.company || '',
      tk: p.ticker || 'IEPF',
      amt: p.amount || '',
      img: mediaImageUrl(p.image),
      date: isoDay(p.date),
      title: p.title,
      c1,
      c2,
      intro: p.intro || '',
      featured: !!p.featured,
      sections: p.sections || [],
      hasBody: !!p.hasBody,
    };
  });
  // the featured post leads the Resources page
  const fi = posts.findIndex((p) => p.featured);
  if (fi > 0) posts.unshift(posts.splice(fi, 1)[0]);
  // only plain web links are used as news links
  const news = (data.news || []).map((n) => ({ date: isoDay(n.date), title: n.title, sum: n.summary || '', url: /^https?:\/\//i.test(n.url || '') ? n.url : '' }));

  return {
    reviews: reviews.length ? reviews : null,
    testimonials: homeClient.length || homePartner.length
      ? { client: homeClient.map(asTestimonial), partner: homePartner.map(asTestimonial) }
      : null,
    partnerStories: homePartner.length ? homePartner.map(asTestimonial) : null,
    posts: posts.length ? posts : null,
    news: news.length ? news : null,
  };
}

let memory = null; // fresh copy for this browser session
let inflight = null;

function readCache() {
  if (memory) return memory;
  try { const s = localStorage.getItem(CACHE_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
}

export function fetchSiteContent() {
  if (!inflight) {
    inflight = api.get('/site-content/public', { timeout: 8000 })
      .then((res) => {
        const adapted = adaptSiteContent(res.data);
        memory = adapted;
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(adapted)); } catch { /* storage full or blocked */ }
        return adapted;
      })
      .catch(() => null)
      .finally(() => { setTimeout(() => { inflight = null; }, 30000); });
  }
  return inflight;
}

// Forget the cached copy (the portal calls this after an edit so the admin's own
// browser shows the change on the next page view).
export function clearSiteContentCache() {
  memory = null;
  inflight = null;
  try { localStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
}

// React hook for public pages: returns the adapted content (or null = built-in content).
export function useSiteContent() {
  const [content, setContent] = useState(readCache);
  useEffect(() => {
    let off = false;
    fetchSiteContent().then((fresh) => {
      if (off || !fresh) return;
      setContent((cur) => {
        if (JSON.stringify(cur) === JSON.stringify(fresh)) return cur;
        // re-render only while the visitor is near the top, so nobody loses their place
        return window.scrollY < 120 ? fresh : cur;
      });
    });
    return () => { off = true; };
  }, []);
  return content;
}
