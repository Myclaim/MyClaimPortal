/*
 * Website Enquiries (super admin only): everything visitors submit through the public
 * website's forms, with the form it came from and every field they filled in.
 *
 *   GET   /api/website-enquiries/leads      ?form=&status=&q=&page=&limit=   lead forms
 *   PATCH /api/website-enquiries/leads/:id  { status }                       new / in_discussion / not_interested / converted
 *   GET   /api/website-enquiries/partners   ?status=&q=&page=&limit=          Become Associate applications
 *   PATCH /api/website-enquiries/partners/:id { status, notes }              pending / contacted / approved / rejected
 *   GET   /api/website-enquiries/summary                                     counts per form, new in the last 24h
 *
 * Leads saved before the form tracking existed have no `source`; they are recognised by
 * the note the website used to write ("Captured from Landing Page ...").
 */
const express = require('express');
const router = express.Router();
const { protect, superAdminOnly } = require('../middleware/authMiddleware');
const Lead = require('../models/Lead');
const PartnerRequest = require('../models/PartnerRequest');
const { bustLeadsCache } = require('../controllers/crm/leadController');

router.use(protect, superAdminOnly);

const LEGACY_WEBSITE_NOTE = /^(Captured from|Lead captured from Landing Page)/;
const websiteLeadFilter = { $or: [{ source: /^Website/ }, { notes: LEGACY_WEBSITE_NOTE }] };
const LEAD_STATUSES = ['new', 'in_discussion', 'not_interested', 'converted'];
const PARTNER_STATUSES = ['pending', 'contacted', 'approved', 'rejected'];

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const page = (req) => {
  const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const p = Math.max(1, parseInt(req.query.page, 10) || 1);
  return { limit, skip: (p - 1) * limit, page: p };
};

router.get('/summary', async (req, res) => {
  try {
    const since = new Date(Date.now() - 24 * 3600 * 1000);
    const [bySource, legacy, total, newToday, partners, partnersNew] = await Promise.all([
      Lead.aggregate([{ $match: { source: /^Website/ } }, { $group: { _id: '$source', count: { $sum: 1 }, unhandled: { $sum: { $cond: [{ $eq: ['$status', 'new'] }, 1, 0] } } } }]),
      Lead.countDocuments({ source: { $exists: false }, notes: LEGACY_WEBSITE_NOTE }),
      Lead.countDocuments(websiteLeadFilter),
      Lead.countDocuments({ ...websiteLeadFilter, createdAt: { $gte: since } }),
      PartnerRequest.countDocuments(),
      PartnerRequest.countDocuments({ status: 'pending' }),
    ]);
    const forms = bySource.map((s) => ({ source: s._id, count: s.count, unhandled: s.unhandled }));
    if (legacy) forms.push({ source: 'Website · older form (before tracking)', count: legacy, unhandled: null });
    res.json({ success: true, total, newToday, forms, partners, partnersPending: partnersNew });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/leads', async (req, res) => {
  try {
    const { limit, skip, page: p } = page(req);
    const and = [websiteLeadFilter];
    if (req.query.form) {
      and.push(req.query.form === 'legacy' ? { source: { $exists: false } } : { source: String(req.query.form) });
    }
    if (LEAD_STATUSES.includes(req.query.status)) and.push({ status: req.query.status });
    if (req.query.q) {
      const re = new RegExp(escapeRe(String(req.query.q).trim().slice(0, 80)), 'i');
      and.push({ $or: [{ name: re }, { phone: re }, { email: re }, { company: re }, { city: re }, { notes: re }] });
    }
    const filter = { $and: and };
    const [items, total] = await Promise.all([
      Lead.find(filter)
        .select('name firstName lastName phone email city countryCode company source formData serviceInterest notes status createdAt updatedAt')
        .sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Lead.countDocuments(filter),
    ]);
    res.json({ success: true, items, total, page: p, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/leads/:id', async (req, res) => {
  try {
    if (!LEAD_STATUSES.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid status' });
    const lead = await Lead.findOneAndUpdate({ _id: req.params.id, ...websiteLeadFilter }, { status: req.body.status }, { new: true })
      .select('status updatedAt').lean();
    if (!lead) return res.status(404).json({ success: false, message: 'Not found' });
    bustLeadsCache(); // Lead Centre shows the new status too
    res.json({ success: true, item: lead });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/partners', async (req, res) => {
  try {
    const { limit, skip, page: p } = page(req);
    const filter = {};
    if (PARTNER_STATUSES.includes(req.query.status)) filter.status = req.query.status;
    if (req.query.q) {
      const re = new RegExp(escapeRe(String(req.query.q).trim().slice(0, 80)), 'i');
      filter.$or = [{ fullName: re }, { phone: re }, { email: re }, { city: re }, { profession: re }];
    }
    const [items, total] = await Promise.all([
      PartnerRequest.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      PartnerRequest.countDocuments(filter),
    ]);
    res.json({ success: true, items, total, page: p, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/partners/:id', async (req, res) => {
  try {
    const update = { reviewedBy: req.user._id, reviewedAt: new Date() };
    if (req.body.status !== undefined) {
      if (!PARTNER_STATUSES.includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid status' });
      update.status = req.body.status;
    }
    if (req.body.notes !== undefined) update.notes = String(req.body.notes).slice(0, 4000);
    const item = await PartnerRequest.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
