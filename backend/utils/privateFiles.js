const crypto = require('crypto');
const express = require('express');
const path = require('path');
const jwtSecret = require('../config/jwtSecret');

// Uploaded files are KYC papers, so a bare /uploads/... link must not open them.
// Every /uploads/... path in an API answer gets a signed, expiring part:
//   /uploads/documents/a.pdf  ->  /uploads/~<expiry>.<signature>/documents/a.pdf
// Whoever is allowed to read the answer can open the file, and nobody else.
// The signature sits in the path (not after a "?") so the file name still ends in .pdf.
const HOUR = 60 * 60 * 1000;
const VALID_HOURS = 12;
const PATH = /^(https?:\/\/[^/]+)?[\\/]?uploads[\\/](?:~[^\\/]+[\\/])?(.+)$/;

const signature = (file, expires) =>
  crypto.createHmac('sha256', `files:${jwtSecret()}`).update(`${expires}:${file}`).digest('base64url').slice(0, 32);

const signPath = (value) => {
  const match = PATH.exec(value);
  if (!match) return value;
  const file = match[2].replace(/\\/g, '/');
  // whole hours, so the link stays the same for a while and the browser can cache it
  const expires = (Math.floor(Date.now() / HOUR) + VALID_HOURS + 1) * HOUR;
  return `${match[1] || ''}/uploads/~${expires}.${signature(file, expires)}/${file}`;
};

// Express "json replacer": runs on every value of every res.json()
const jsonReplacer = (key, value) => (typeof value === 'string' && value.includes('uploads') ? signPath(value) : value);

// A signed link that a form sends back is saved as the plain path again
const unsign = (value) => {
  if (typeof value === 'string') return value.replace(/([\\/]uploads[\\/])~[^\\/]+[\\/]/, '$1');
  if (value && typeof value === 'object') for (const key of Object.keys(value)) value[key] = unsign(value[key]);
  return value;
};
const unsignBody = (req, res, next) => {
  if (req.body) req.body = unsign(req.body);
  next();
};

const serveFiles = (dir) => {
  const files = express.static(dir, { index: false, setHeaders: (res) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'private, max-age=3600');
  } });
  return (req, res, next) => {
    const match = /^\/~(\d+)\.([\w-]+)(\/.+)$/.exec(req.url.split('?')[0]);
    const deny = () => res.status(403).json({ message: 'This file link is not valid any more. Please open it again from the portal.' });
    if (!match) return deny();
    let file;
    try { file = decodeURIComponent(match[3]).slice(1); } catch { return deny(); }
    const good = Buffer.from(signature(file, match[1]));
    const given = Buffer.from(match[2]);
    if (Number(match[1]) < Date.now() || good.length !== given.length || !crypto.timingSafeEqual(good, given)) return deny();
    if (path.posix.normalize(file) !== file) return deny();
    req.url = match[3];
    files(req, res, next);
  };
};

module.exports = { jsonReplacer, unsignBody, serveFiles, signPath };
