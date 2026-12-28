const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads/documents directory exists
const docsDir = path.join(__dirname, '..', 'uploads', 'documents');
if (!fs.existsSync(docsDir)) {
  fs.mkdirSync(docsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // These ids become folder names: ignore anything that is not a plain id
    const plainId = (v) => (/^[0-9a-f]{24}$/i.test(String(v || '')) ? String(v) : '');
    const { linked_to } = req.body;
    const client_id = plainId(req.body.client_id);
    const ticket_id = plainId(req.body.ticket_id);
    const userId = plainId(req.body.userId);
    let targetSubDir = 'general';

    if (userId) {
      targetSubDir = `clients/${userId}`;
    } else if (linked_to === 'client' && client_id) {
      targetSubDir = `clients/${client_id}`;
    } else if (linked_to === 'ticket' && ticket_id) {
      targetSubDir = `tickets/${ticket_id}`;
    } else if (req.user && req.user._id) {
      targetSubDir = `users/${req.user._id}`;
    }

    const finalPath = path.join(docsDir, targetSubDir);
    
    if (!fs.existsSync(finalPath)) {
      fs.mkdirSync(finalPath, { recursive: true });
    }
    
    cb(null, finalPath);
  },

  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now();
    const originalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${uniqueSuffix}-${originalName}`);
  }
});

// Files a browser would run as a page, and programs
const BLOCKED = /\.(html?|xhtml|svg|xml|js|mjs|php|exe|bat|cmd|sh|msi|apk|jar)$/i;

const uploadDocs = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (BLOCKED.test(file.originalname)) {
      const error = new Error('This file type is not allowed. Please upload a PDF, image or Office file.');
      error.status = 400;
      return cb(error);
    }
    cb(null, true);
  },
  limits: { fileSize: 25 * 1024 * 1024 },
});

module.exports = uploadDocs;
