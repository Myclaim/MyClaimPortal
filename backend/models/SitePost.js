const mongoose = require('mongoose');

// A blog post / guide on the public Resources page and its article page
// (/resources/:slug). A post goes live once it is published AND its date has
// arrived, so a future date works as "schedule for later".
const sectionSchema = new mongoose.Schema(
  {
    heading: { type: String, trim: true, default: '' },
    body: { type: String, default: '' }, // paragraphs separated by a blank line
    bullets: [{ type: String, trim: true }],
  },
  { _id: false }
);

const sitePostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    company: { type: String, trim: true, default: '' }, // shown on the cover, e.g. "HDFC Bank"
    ticker: { type: String, trim: true, uppercase: true, default: '' }, // e.g. "HDFCBANK"
    amount: { type: String, trim: true, default: '' }, // crore figure on the cover, e.g. "1,700"
    image: { type: String, trim: true, default: '' }, // cover picture; empty = coloured cover
    theme: { type: String, default: 'blue' }, // cover colour preset
    date: { type: Date, default: Date.now }, // publish date (future = scheduled)
    intro: { type: String, trim: true, default: '' },
    body: { type: String, default: '', maxlength: 1000000 }, // full blog from the portal's text box (HTML)
    sections: [sectionSchema], // older blogs, used when body is empty; both empty = the standard IEPF guide text
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    order: { type: Number, default: 0 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SitePost', sitePostSchema);
