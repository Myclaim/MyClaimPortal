/*
 * Website content (CMS) for the public site: reviews, blog posts, news and media coverage.
 *
 *   GET    /api/site-content/public                 published content for the website (no login)
 *   GET    /api/site-content/admin/:type            everything, incl. drafts        (super admin / content editor)
 *   POST   /api/site-content/admin/:type            create                          (super admin)
 *   PUT    /api/site-content/admin/:type/:id        update                          (super admin)
 *   DELETE /api/site-content/admin/:type/:id        delete                          (super admin)
 *   POST   /api/site-content/admin/:type/reorder    { ids: [...] } new display order (super admin)
 *   POST   /api/site-content/admin/import-defaults  copy the old hardcoded content into empty collections
 *   GET    /api/site-content/admin/ai-status        is "Draft with AI" available (ANTHROPIC_API_KEY set)?
 *   POST   /api/site-content/admin/ai-draft         { company, ticker, amount, notes } -> blog draft (not saved)
 *
 *   GET    /api/site-content/public/posts/:slug     full text of one blog ({ body })
 *   GET    /api/site-content/public/media           published media cards, without the article text
 *   GET    /api/site-content/public/media/:slug     one media article in full
 *   GET    /api/site-content/media-image/:id        a picture uploaded for a blog or the Media page
 *   POST   /api/site-content/admin/media/preview    { url } -> headline, image, text read from a news link (not saved)
 *   POST   /api/site-content/admin/media/image      image bytes -> { image } path to store on the item
 *
 * :type is one of reviews | posts | news | media.
 */
const express = require('express');
const router = express.Router();
const { protect, websiteEditor } = require('../middleware/authMiddleware');
const SiteReview = require('../models/SiteReview');
const SitePost = require('../models/SitePost');
const SiteNews = require('../models/SiteNews');
const SiteMedia = require('../models/SiteMedia');
const SiteMediaImage = require('../models/SiteMediaImage');
const { fetchPreview } = require('../services/linkPreview');
const DEFAULTS = require('../data/siteContentDefaults');
const blogAI = require('../services/blogDraftAI');

const MODELS = { reviews: SiteReview, posts: SitePost, news: SiteNews, media: SiteMedia };

// Fields the portal may set for each type (anything else in the body is ignored).
const FIELDS = {
  reviews: ['kind', 'name', 'role', 'quote', 'caseLabel', 'categories', 'rating', 'featured', 'showOnHome', 'status', 'order'],
  posts: ['title', 'slug', 'company', 'ticker', 'amount', 'image', 'theme', 'date', 'intro', 'body', 'sections', 'featured', 'status', 'order'],
  news: ['title', 'summary', 'date', 'url', 'status', 'order'],
  media: ['title', 'slug', 'summary', 'source', 'url', 'image', 'date', 'body', 'status', 'order'],
};

const pick = (type, body) => {
  const out = {};
  FIELDS[type].forEach((k) => { if (body[k] !== undefined) out[k] = body[k]; });
  if (type === 'reviews' && Array.isArray(out.categories)) {
    out.categories = out.categories.filter((c) => SiteReview.CATEGORIES.includes(c));
  }
  if (type === 'posts' && Array.isArray(out.sections)) {
    out.sections = out.sections
      .map((s) => ({
        heading: String(s.heading || '').trim(),
        body: String(s.body || '').trim(),
        bullets: (Array.isArray(s.bullets) ? s.bullets : []).map((b) => String(b).trim()).filter(Boolean),
      }))
      .filter((s) => s.heading || s.body || s.bullets.length);
  }
  if (type === 'media' || type === 'posts') {
    if (out.url && !/^https?:\/\//i.test(String(out.url).trim())) throw new Error('The article link must start with http:// or https://');
    if (out.image && !/^(https?:\/\/|\/site-content\/media-image\/[a-f0-9]{24}$)/i.test(String(out.image).trim())) throw new Error('The image link must start with http:// or https://');
  }
  return out;
};

const slugify = (s) => String(s || '')
  .toLowerCase()
  .replace(/₹/g, 'rs ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80) || 'post';

// Slug from the given value (or the title), made unique by adding -2, -3 ...
async function uniqueSlug(Model, wanted, title, exceptId) {
  const base = slugify(wanted || title);
  let slug = base;
  for (let n = 2; ; n += 1) {
    const clash = await Model.findOne({ slug, ...(exceptId ? { _id: { $ne: exceptId } } : {}) }).select('_id').lean();
    if (!clash) return slug;
    slug = `${base}-${n}`;
  }
}

const HAS_SLUG = ['posts', 'media']; // types with their own page on the website

const validType = (req, res, next) => {
  if (!MODELS[req.params.type]) return res.status(404).json({ success: false, message: 'Unknown content type' });
  next();
};

const sortOrder = { order: 1, createdAt: -1 };

// ---------- public ----------
router.get('/public', async (req, res) => {
  try {
    const now = new Date();
    const [reviews, posts, news] = await Promise.all([
      SiteReview.find({ status: 'published' }).sort(sortOrder).select('-updatedBy -__v').lean(),
      // the full text is left out (hasBody says there is one): the blog page loads it separately
      SitePost.aggregate([
        { $match: { status: 'published', date: { $lte: now } } },
        { $sort: sortOrder },
        { $addFields: { hasBody: { $ne: [{ $ifNull: ['$body', ''] }, ''] } } },
        { $project: { body: 0, updatedBy: 0, __v: 0 } },
      ]),
      SiteNews.find({ status: 'published' }).sort({ order: 1, date: -1 }).select('-updatedBy -__v').lean(),
    ]);
    // no browser caching: a change made in the portal must show on the very next page view
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, reviews, posts, news });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load website content' });
  }
});

router.get('/public/posts/:slug', async (req, res) => {
  try {
    const post = await SitePost.findOne({ slug: String(req.params.slug), status: 'published', date: { $lte: new Date() } }).select('body').lean();
    if (!post) return res.status(404).json({ success: false, message: 'Not found' });
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, body: post.body || '' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load this blog' });
  }
});

router.get('/public/media', async (req, res) => {
  try {
    const list = await SiteMedia.aggregate([
      { $match: { status: 'published' } },
      { $sort: { order: 1, date: -1 } },
      { $project: { title: 1, slug: 1, summary: 1, source: 1, url: 1, image: 1, date: 1, hasArticle: { $ne: [{ $ifNull: ['$body', ''] }, ''] } } },
    ]);
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, media: list });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load media coverage' });
  }
});

router.get('/public/media/:slug', async (req, res) => {
  try {
    const item = await SiteMedia.findOne({ slug: String(req.params.slug), status: 'published' }).select('-updatedBy -__v').lean();
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load this article' });
  }
});

router.get('/media-image/:id', async (req, res) => {
  try {
    const img = await SiteMediaImage.findById(req.params.id);
    if (!img) return res.status(404).end();
    res.set({ 'Content-Type': img.contentType, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=31536000, immutable' });
    res.send(img.data);
  } catch (err) {
    res.status(404).end();
  }
});

// ---------- super admin / content editor ----------
router.use('/admin', protect, websiteEditor);

router.post('/admin/media/preview', async (req, res) => {
  try {
    res.json({ success: true, preview: await fetchPreview(req.body.url) });
  } catch (err) {
    if (!err.expose) console.error('[Media preview]', err.message);
    res.status(err.expose ? err.status : 500).json({ success: false, message: err.expose ? err.message : 'This link could not be read.' });
  }
});

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
router.post('/admin/media/image', express.raw({ type: IMAGE_TYPES, limit: '4mb' }), async (req, res) => {
  try {
    if (!Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ success: false, message: 'Please choose a JPG, PNG, WebP or GIF image.' });
    const img = await SiteMediaImage.create({ data: req.body, contentType: req.get('content-type').split(';')[0].trim().toLowerCase(), uploadedBy: req.user._id });
    res.status(201).json({ success: true, image: `/site-content/media-image/${img._id}` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'The image could not be saved.' });
  }
});

router.post('/admin/import-defaults', async (req, res) => {
  try {
    const added = {};
    for (const type of Object.keys(MODELS)) {
      if (!DEFAULTS[type]) continue; // media starts empty
      const count = await MODELS[type].countDocuments();
      if (count > 0) { added[type] = 0; continue; }
      const docs = DEFAULTS[type].map((d) => ({ ...d, updatedBy: req.user._id }));
      await MODELS[type].insertMany(docs);
      added[type] = docs.length;
    }
    res.json({ success: true, added });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// "Draft with AI" for blogs (these must come before the /admin/:type routes)
router.get('/admin/ai-status', (req, res) => {
  res.json({ success: true, available: blogAI.isConfigured(), model: blogAI.MODEL });
});

router.post('/admin/ai-draft', async (req, res) => {
  if (!blogAI.isConfigured()) {
    return res.status(503).json({ success: false, message: 'AI drafting is not set up yet. Add ANTHROPIC_API_KEY to the backend environment.' });
  }
  try {
    const clip = (v, n) => String(v || '').trim().slice(0, n);
    const draft = await blogAI.draftBlogPost({
      company: clip(req.body.company, 120),
      ticker: clip(req.body.ticker, 30),
      amount: clip(req.body.amount, 30),
      notes: clip(req.body.notes, 4000),
    });
    res.json({ success: true, draft });
  } catch (err) {
    console.error('[AI draft]', err.message);
    // only our own messages pass through; Anthropic API errors (e.g. a bad key = 401) must not reach the
    // portal as 401, which would log the admin out
    if (err.expose) return res.status(err.status).json({ success: false, message: err.message });
    res.status(502).json({ success: false, message: 'The AI draft could not be created right now. Please try again in a minute.' });
  }
});

router.get('/admin/:type', validType, async (req, res) => {
  try {
    const sort = ['news', 'media'].includes(req.params.type) ? { order: 1, date: -1 } : sortOrder;
    const items = await MODELS[req.params.type].find().sort(sort).lean();
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/admin/:type/reorder', validType, async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids : [];
    await Promise.all(ids.map((id, i) => MODELS[req.params.type].updateOne({ _id: id }, { $set: { order: i } })));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/admin/:type', validType, async (req, res) => {
  try {
    const { type } = req.params;
    const data = pick(type, req.body);
    if (HAS_SLUG.includes(type)) data.slug = await uniqueSlug(MODELS[type], data.slug, data.title);
    if (data.order === undefined) {
      // new items go to the top of the list
      const first = await MODELS[type].findOne().sort({ order: 1 }).select('order').lean();
      data.order = first ? first.order - 1 : 0;
    }
    const item = await MODELS[type].create({ ...data, updatedBy: req.user._id });
    res.status(201).json({ success: true, item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put('/admin/:type/:id', validType, async (req, res) => {
  try {
    const { type, id } = req.params;
    const data = pick(type, req.body);
    if (HAS_SLUG.includes(type) && (data.slug !== undefined || data.title !== undefined)) {
      const current = await MODELS[type].findById(id).select('slug title').lean();
      if (!current) return res.status(404).json({ success: false, message: 'Not found' });
      data.slug = await uniqueSlug(MODELS[type], data.slug || current.slug, data.title || current.title, id);
    }
    const item = await MODELS[type].findByIdAndUpdate(id, { ...data, updatedBy: req.user._id }, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete('/admin/:type/:id', validType, async (req, res) => {
  try {
    const item = await MODELS[req.params.type].findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
