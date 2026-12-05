const mongoose = require('mongoose');

// Email sign-ups from the "Stay updated" / "Get new guides" forms on the public website.
const newsletterSubscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    source: { type: String, trim: true, default: 'Website' }, // page / form where they signed up
    status: { type: String, enum: ['subscribed', 'unsubscribed'], default: 'subscribed' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('NewsletterSubscriber', newsletterSubscriberSchema);
