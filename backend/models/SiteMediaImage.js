const mongoose = require('mongoose');

// Pictures uploaded for the Media page. Kept in the database because the
// server's own disk is wiped on every deploy.
const siteMediaImageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteMediaImage', siteMediaImageSchema);
