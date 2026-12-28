const mongoose = require('mongoose');

// A press / media coverage card on the public Media page (/media).
// `url` is the publisher's article; `body` is our own full article, written in the portal editor (HTML).
const siteMediaSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    slug: { type: String, required: true, unique: true },
    summary: { type: String, trim: true, default: '', maxlength: 1000 },
    source: { type: String, trim: true, default: '', maxlength: 120 }, // publisher, e.g. "Mint"
    url: { type: String, trim: true, default: '' },
    image: { type: String, trim: true, default: '' }, // https://... or /site-content/media-image/<id>
    date: { type: Date, default: Date.now },
    body: { type: String, default: '', maxlength: 1000000 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    order: { type: Number, default: 0 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteMedia', siteMediaSchema);
