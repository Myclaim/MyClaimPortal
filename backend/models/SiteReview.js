const mongoose = require('mongoose');

// A client or partner review shown on the public website (Reviews page, home
// testimonials, Become Associate partner stories). Managed by the super admin
// from the portal's "Website Content" page.
const REVIEW_CATEGORIES = ['iepf', 'demat', 'nri', 'legal', 'dup', 'her', 'tr', 'un'];

const siteReviewSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['client', 'partner'], default: 'client' },
    name: { type: String, required: true, trim: true },
    role: { type: String, trim: true, default: '' }, // e.g. "USA NRI Investor", "Chartered Accountant (Ahmedabad)"
    image: { type: String, trim: true, default: '' }, // photo of the person; empty = their initials
    quote: { type: String, required: true, trim: true },
    caseLabel: { type: String, trim: true, default: '' }, // e.g. "Titan & Reliance IEPF Recovery (₹42 Lakhs)"
    categories: [{ type: String, enum: REVIEW_CATEGORIES }],
    rating: { type: Number, min: 1, max: 5, default: 5 },
    featured: { type: Boolean, default: false }, // big card + hero carousel on the Reviews page
    showOnHome: { type: Boolean, default: false }, // home testimonials / partner stories
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    order: { type: Number, default: 0 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

siteReviewSchema.statics.CATEGORIES = REVIEW_CATEGORIES;

module.exports = mongoose.model('SiteReview', siteReviewSchema);
