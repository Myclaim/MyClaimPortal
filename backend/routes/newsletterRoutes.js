/*
 * Newsletter sign-ups from the public website.
 *   POST /api/newsletter   { email, source }  public; signing up twice just refreshes the record
 *   GET  /api/newsletter                       super admin / content editor: list of subscribers (newest first)
 *   DELETE /api/newsletter/:id                 super admin / content editor: remove a subscriber
 */
const express = require('express');
const router = express.Router();
const { protect, websiteEditor } = require('../middleware/authMiddleware');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

router.post('/', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 200) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    const source = String(req.body.source || 'Website').trim().slice(0, 120);
    await NewsletterSubscriber.findOneAndUpdate(
      { email },
      { $set: { status: 'subscribed', source } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ success: true, message: 'Subscribed' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not subscribe right now. Please try again.' });
  }
});

router.get('/', protect, websiteEditor, async (req, res) => {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, subscribers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', protect, websiteEditor, async (req, res) => {
  try {
    const sub = await NewsletterSubscriber.findByIdAndDelete(req.params.id);
    if (!sub) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
