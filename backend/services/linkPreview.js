/*
 * Reads a news article's own share details (headline, picture, short
 * description, publisher, date) from its link, for the Media page editor.
 * Only the short description the publisher provides for sharing is used, never
 * the full article text.
 *
 * The link comes from a user, so requests to private / internal addresses are
 * refused, including after a redirect or through DNS.
 */
const axios = require('axios');
const dns = require('dns');
const net = require('net');
const http = require('http');
const https = require('https');

const fail = (status, message) => Object.assign(new Error(message), { status, expose: true });

const blocked = new net.BlockList();
[['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12],
  ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3]].forEach(([a, p]) => blocked.addSubnet(a, p, 'ipv4'));
// IPv6: only global unicast (2000::/3) is allowed, minus the ranges that embed an IPv4 address
const global6 = new net.BlockList();
global6.addSubnet('2000::', 3, 'ipv6');
[['2002::', 16], ['2001::', 32]].forEach(([a, p]) => blocked.addSubnet(a, p, 'ipv6'));

function isPublicAddress(ip) {
  const v = net.isIP(ip);
  if (v === 4) return !blocked.check(ip, 'ipv4');
  if (v === 6) return global6.check(ip, 'ipv6') && !blocked.check(ip, 'ipv6');
  return false;
}

// DNS lookup that only ever returns public addresses (used for every connection)
function safeLookup(hostname, options, cb) {
  dns.lookup(hostname, { ...options, all: true }, (err, list) => {
    if (err) return cb(err);
    if (!list.length || list.some((a) => !isPublicAddress(a.address))) return cb(fail(400, 'This link cannot be opened.'));
    if (options.all) return cb(null, list);
    return cb(null, list[0].address, list[0].family);
  });
}

function assertPublicUrl(protocol, hostname) {
  const host = String(hostname || '').replace(/^\[|\]$/g, '');
  if (!/^https?:$/.test(protocol || '')) throw fail(400, 'The link must start with http:// or https://');
  if (net.isIP(host) && !isPublicAddress(host)) throw fail(400, 'This link cannot be opened.');
}

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…' };
const codePoint = (n) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '');
const decode = (s) => String(s || '')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => codePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => codePoint(parseInt(d, 10)))
  .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] || m);
const clean = (s, max) => {
  const t = decode(decode(s)).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max).replace(/\s+\S*$/, '')}…` : t;
};

function readMeta(html) {
  const meta = {};
  for (const tag of html.match(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi) || []) {
    const attr = {};
    for (const m of tag.matchAll(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) attr[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4];
    const key = (attr.property || attr.name || attr.itemprop || '').toLowerCase();
    if (key && attr.content && !meta[key]) meta[key] = attr.content;
  }
  return meta;
}

// schema.org article data, used when a page has no share tags
function readJsonLd(html) {
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1].trim());
      const list = [].concat(parsed).flatMap((x) => (x && x['@graph'] ? x['@graph'] : [x]));
      const hit = list.find((x) => x && x.headline && /article|posting/i.test([].concat(x['@type']).join(' ')));
      if (hit) return hit;
    } catch { /* badly formed data on the page: ignore */ }
  }
  return {};
}

function parsePreview(html, pageUrl) {
  const m = readMeta(html);
  const ld = readJsonLd(html);
  const ldImage = [].concat(ld.image || [])[0];
  const pageTitle = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1];
  let image = decode(m['og:image:secure_url'] || m['og:image'] || m['twitter:image'] || m['twitter:image:src'] || (ldImage && ldImage.url) || ldImage || '');
  try { image = image ? new URL(image, pageUrl).href : ''; } catch { image = ''; }
  if (!/^https?:/i.test(image)) image = '';
  const day = new Date(m['article:published_time'] || ld.datePublished || m.datepublished || m['publish-date'] || '');
  const source = clean(m['og:site_name'] || (ld.publisher && ld.publisher.name), 120) || new URL(pageUrl).hostname.replace(/^www\./, '');
  let title = clean(m['og:title'] || m['twitter:title'] || ld.headline || pageTitle, 300);
  // "Headline | Mint" -> "Headline"
  const plain = (t) => t.toLowerCase().replace(/\s+/g, '');
  const tail = title.match(/^(.+)\s[|–—-]\s([^|–—]+)$/);
  if (tail && plain(tail[2]) === plain(source)) title = tail[1].trim();
  return {
    title,
    summary: clean(m['og:description'] || m['twitter:description'] || m.description || ld.description, 400),
    source,
    image: image.replace(/^http:/i, 'https:'),
    date: Number.isNaN(day.getTime()) ? '' : day.toISOString(),
  };
}

async function fetchPreview(link) {
  let u;
  try { u = new URL(String(link || '').trim()); } catch { throw fail(400, 'Please paste a full link, starting with https://'); }
  assertPublicUrl(u.protocol, u.hostname);
  let res;
  try {
    res = await axios.get(u.href, {
      timeout: 12000,
      signal: AbortSignal.timeout(20000),
      maxContentLength: 6 * 1024 * 1024,
      maxRedirects: 5,
      proxy: false,
      responseType: 'text',
      httpAgent: new http.Agent({ lookup: safeLookup }),
      httpsAgent: new https.Agent({ lookup: safeLookup }),
      beforeRedirect: (o) => assertPublicUrl(o.protocol, o.hostname),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; LinkPreview/1.0)', Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'en-IN,en;q=0.9' },
    });
  } catch (err) {
    if (err.expose) throw err;
    if (err.cause && err.cause.expose) throw err.cause;
    if (err.response && [401, 403, 429, 451].includes(err.response.status)) throw fail(422, 'This website does not allow its details to be read automatically. Please fill in the headline, text and image yourself.');
    if (err.response && err.response.status === 404) throw fail(422, 'No article was found at this link. Please check it.');
    throw fail(422, 'This link could not be read. Please check it, or fill in the details yourself.');
  }
  if (!/html/i.test(res.headers['content-type'] || '')) throw fail(422, 'This link is not a web page. Please paste the article’s link.');
  const finalUrl = (res.request && res.request.res && res.request.res.responseUrl) || u.href;
  const preview = parsePreview(String(res.data), finalUrl);
  if (!preview.title) throw fail(422, 'No headline was found on this page. Please fill in the details yourself.');
  return preview;
}

module.exports = { fetchPreview, parsePreview, isPublicAddress };
