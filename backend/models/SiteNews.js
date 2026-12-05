const mongoose = require('mongoose');

// A regulatory news item on the public Resources page ("In the news").
const siteNewsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    summary: { type: String, trim: true, default: '' },
    date: { type: Date, default: Date.now },
    url: { type: String, trim: true, default: '' }, // optional link to the original article
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    order: { type: Number, default: 0 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteNews', siteNewsSchema);
