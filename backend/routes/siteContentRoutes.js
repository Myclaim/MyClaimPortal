/*
 * Website content (CMS) for the public site: reviews, blog posts and news.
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
 * :type is one of reviews | posts | news.
 */
const express = require('express');
const router = express.Router();
const { protect, websiteEditor } = require('../middleware/authMiddleware');
const SiteReview = require('../models/SiteReview');
const SitePost = require('../models/SitePost');
const SiteNews = require('../models/SiteNews');
const DEFAULTS = require('../data/siteContentDefaults');
const blogAI = require('../services/blogDraftAI');

const MODELS = { reviews: SiteReview, posts: SitePost, news: SiteNews };

// Fields the portal may set for each type (anything else in the body is ignored).
const FIELDS = {
  reviews: ['kind', 'name', 'role', 'quote', 'caseLabel', 'categories', 'rating', 'featured', 'showOnHome', 'status', 'order'],
  posts: ['title', 'slug', 'company', 'ticker', 'amount', 'theme', 'date', 'intro', 'sections', 'featured', 'status', 'order'],
  news: ['title', 'summary', 'date', 'url', 'status', 'order'],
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
  return out;
};

const slugify = (s) => String(s || '')
  .toLowerCase()
  .replace(/₹/g, 'rs ')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 80) || 'post';

// Slug from the given value (or the title), made unique by adding -2, -3 ...
async function uniqueSlug(wanted, title, exceptId) {
  const base = slugify(wanted || title);
  let slug = base;
  for (let n = 2; ; n += 1) {
    const clash = await SitePost.findOne({ slug, ...(exceptId ? { _id: { $ne: exceptId } } : {}) }).select('_id').lean();
    if (!clash) return slug;
    slug = `${base}-${n}`;
  }
}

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
      SitePost.find({ status: 'published', date: { $lte: now } }).sort(sortOrder).select('-updatedBy -__v').lean(),
      SiteNews.find({ status: 'published' }).sort({ order: 1, date: -1 }).select('-updatedBy -__v').lean(),
    ]);
    // no browser caching: a change made in the portal must show on the very next page view
    res.set('Cache-Control', 'no-cache');
    res.json({ success: true, reviews, posts, news });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not load website content' });
  }
});

// ---------- super admin / content editor ----------
router.use('/admin', protect, websiteEditor);

router.post('/admin/import-defaults', async (req, res) => {
  try {
    const added = {};
    for (const type of Object.keys(MODELS)) {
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
    const sort = req.params.type === 'news' ? { order: 1, date: -1 } : sortOrder;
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
    if (type === 'posts') data.slug = await uniqueSlug(data.slug, data.title);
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
    if (type === 'posts' && (data.slug !== undefined || data.title !== undefined)) {
      const current = await SitePost.findById(id).select('slug title').lean();
      if (!current) return res.status(404).json({ success: false, message: 'Not found' });
      data.slug = await uniqueSlug(data.slug || current.slug, data.title || current.title, id);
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
