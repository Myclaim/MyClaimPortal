const Document = require('../models/Document');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const User = require('../models/User');
const fs = require('fs');
const path = require('path');
const Admin = require('../models/admin/Admin');
const Partner = require('../models/partner/Partner');
const Client = require('../models/client/Client');
const Employee = require('../models/employee/Employee');
const Ticket = require('../models/Ticket');
const attachPeople = require('../utils/attachPeople');
const { isAdmin, same, clientIdsOf, partnerIdsOf, canAccessUser, canAccessTicket } = require('../utils/accessScope');

// Own upload, a client in the network, or a ticket the user works on
const canAccessDocument = async (user, doc) => {
  if (isAdmin(user) || user.role === 'employee' || same(doc.uploaded_by, user)) return true;
  if (doc.client_id) return canAccessUser(user, doc.client_id);
  if (doc.ticket_id) {
    const ticket = await Ticket.findById(doc.ticket_id).lean();
    return Boolean(ticket) && canAccessTicket(user, ticket);
  }
  return ['legal', 'company'].includes(doc.doc_category);
};

// @desc    Upload document
// @route   POST /api/documents/upload
// @access  Private
const uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a file' });
    }

    const { linked_to, ticket_id, client_id, name, doc_category, folder, folder_id } = req.body;

    if (!linked_to || !['ticket', 'client', 'global'].includes(linked_to)) {
      return res.status(400).json({ message: 'Invalid linked_to value' });
    }

    let targetClientId = client_id;
    if (req.user.role === 'client') {
      targetClientId = req.user._id;
    }

    if (linked_to === 'client' && !(await canAccessUser(req.user, targetClientId))) {
      return res.status(403).json({ message: 'Not authorized to upload for this client' });
    }
    if (linked_to === 'ticket') {
      const ticket = ticket_id && (await Ticket.findById(ticket_id).lean());
      if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
      if (!(await canAccessTicket(req.user, ticket))) return res.status(403).json({ message: 'Not authorized for this ticket' });
    }
    if (linked_to === 'global' && !isAdmin(req.user)) {
      return res.status(403).json({ message: 'Only admins can publish documents for everyone' });
    }

    // Calculate file_url based on where multer actually saved it
    const fullPath = req.file.path;
    const uploadsIndex = fullPath.indexOf('uploads');
    const fileUrl = '/' + fullPath.substring(uploadsIndex).replace(/\\/g, '/');

    const byAdmin = isAdmin(req.user);

    const targetFolder = folder || 'General';

    if (targetClientId && targetFolder && targetFolder !== 'General') {
      try {
        let clientUser = await Client.findById(targetClientId);
        if (!clientUser) clientUser = await User.findById(targetClientId);
        if (clientUser) {
          if (!clientUser.customFolders) clientUser.customFolders = [];
          if (!clientUser.customFolders.includes(targetFolder)) {
            clientUser.customFolders.push(targetFolder);
            await clientUser.save();
          }
        }
      } catch (fErr) {
        console.error('Error updating client customFolders:', fErr.message);
      }
    }

    const document = await Document.create({
      name: name || req.file.originalname,
      file_url: fileUrl,
      file_type: path.extname(req.file.originalname).substring(1),
      file_size: req.file.size,
      linked_to,
      doc_category: doc_category || 'secondary',
      folder: targetFolder,
      folder_id: folder_id || null,
      ticket_id: linked_to === 'ticket' ? ticket_id : undefined,
      client_id: linked_to === 'client' ? targetClientId : undefined,
      uploaded_by: req.user._id,
      verification_status: byAdmin ? 'verified' : 'pending',
      verified_by: byAdmin ? req.user._id : undefined,
      verifiedAt: byAdmin ? Date.now() : undefined,
    });


    if (linked_to === 'ticket' && ticket_id) {
      await Activity.create({
        action: `Document uploaded to ticket: ${document.name}`,
        user: req.user._id,
      });
    }

    res.status(201).json(document);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all documents (filtered)
// @route   GET /api/documents
// @access  Private
const getDocuments = async (req, res) => {
  try {
    const { ticket_id, client_id, doc_category } = req.query;
    let query = {};

    if (ticket_id) query.ticket_id = ticket_id;
    if (client_id) query.client_id = client_id;
    if (doc_category) query.doc_category = doc_category;

    // Clients and partners: only their own documents and those of their clients
    if (!isAdmin(req.user) && req.user.role !== 'employee') {
      if (ticket_id) {
        const ticket = await Ticket.findById(ticket_id).lean();
        if (!ticket || !(await canAccessTicket(req.user, ticket))) {
          return res.status(403).json({ message: 'Not authorized for this ticket' });
        }
      } else if (req.user.role === 'client') {
        query.client_id = req.user._id;
      } else if (client_id) {
        if (!(await canAccessUser(req.user, client_id))) {
          return res.status(403).json({ message: 'Not authorized for this client' });
        }
      } else {
        query.client_id = { $in: [...(await clientIdsOf(req.user)), ...(await partnerIdsOf(req.user))] };
      }
    }

    const documents = await Document.find(query)
      .populate('ticket_id')
      .sort({ createdAt: -1 })
      .lean();

    // client_id and uploaded_by can be in any of the account collections
    await attachPeople(documents, ['client_id', 'uploaded_by']);

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single document
// @route   GET /api/documents/:id
// @access  Private
const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id).lean();

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (!(await canAccessDocument(req.user, document))) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(await attachPeople(document, ['client_id', 'uploaded_by']));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // RBAC: Only uploader or admin can delete
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin' && document.uploaded_by.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied to delete' });
    }

    // Delete file from storage
    const filePath = path.join(__dirname, '..', document.file_url);
    // a copied document points to the same file: keep it while another record uses it
    const stillUsed = await Document.exists({ file_url: document.file_url, _id: { $ne: document._id } });
    if (!stillUsed && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await document.deleteOne();
    res.json({ message: 'Document removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update document verification status
// @route   PATCH /api/documents/:id/verify
// @access  Private (Admin only)
const updateDocumentStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    if (!['pending', 'verified', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Only allow admin/super_admin
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    document.verification_status = status;
    document.verification_notes = notes || document.verification_notes;
    document.verified_by = req.user._id;
    document.verifiedAt = Date.now();
    await document.save();

    // Log Activity
    await Activity.create({
      action: `Document ${document.name} marked as ${status}`,
      user: req.user._id,
    });

    // Notify uploader if approved/rejected
    if (status === 'verified' || status === 'rejected') {
      await Notification.create({
        user: document.uploaded_by,
        type: status === 'verified' ? 'doc_approved' : 'doc_rejected',
        title: status === 'verified' ? 'Document Approved' : 'Document Rejected',
        message: `Your document "${document.name}" has been ${status === 'verified' ? 'approved' : 'rejected'}.`,
        link: '?tab=docs'
      });
    }

    res.json(document);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Move document to a different folder
// @route   PUT /api/documents/:id/move
// @access  Private
const moveDocument = async (req, res) => {
  try {
    const { folder, folder_id } = req.body;
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ message: 'Document not found' });
    if (!(await canAccessDocument(req.user, document))) return res.status(403).json({ message: 'Access denied' });
    
    document.folder = folder || 'General';
    if (folder_id !== undefined) document.folder_id = folder_id;
    await document.save();
    res.json(document);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Copy document to a different folder
// @route   POST /api/documents/:id/copy
// @access  Private
const copyDocument = async (req, res) => {
  try {
    const { folder, folder_id } = req.body;
    const document = await Document.findById(req.params.id);
    if (!document) return res.status(404).json({ message: 'Document not found' });
    if (!(await canAccessDocument(req.user, document))) return res.status(403).json({ message: 'Access denied' });
    
    // Duplicate the document record
    const newDoc = new Document({
      name: document.name + ' (Copy)',
      file_url: document.file_url,
      file_type: document.file_type,
      file_size: document.file_size,
      linked_to: document.linked_to,
      ticket_id: document.ticket_id,
      client_id: document.client_id,
      doc_category: document.doc_category,
      folder: folder || 'General',
      folder_id: folder_id || null,
      uploaded_by: req.user._id,
      verification_status: 'pending' // reset verification for copied doc
    });

    await newDoc.save();
    res.status(201).json(newDoc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get company documents for a specific client (admin-uploaded, linked to client)
// @route   GET /api/documents/company?client_id=xxx
// @access  Private
const getCompanyDocuments = async (req, res) => {
  try {
    const { client_id } = req.query;
    let query = { doc_category: 'company' };

    // Client can only see their own company docs
    if (req.user.role === 'client') {
      query.client_id = req.user._id;
    } else if (client_id) {
      if (!(await canAccessUser(req.user, client_id))) return res.status(403).json({ message: 'Not authorized for this client' });
      query.client_id = client_id;
    } else if (!isAdmin(req.user) && req.user.role !== 'employee') {
      query.client_id = { $in: [...(await clientIdsOf(req.user)), ...(await partnerIdsOf(req.user))] };
    }

    const documents = await Document.find(query)
      .sort({ createdAt: -1 })
      .lean();

    await attachPeople(documents, ['client_id', 'uploaded_by']);

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get legal documents (global, admin-uploaded)
// @route   GET /api/documents/legal
// @access  Private
const getLegalDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ doc_category: 'legal' })
      .sort({ createdAt: -1 })
      .lean();

    await attachPeople(documents, ['uploaded_by']);

    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  deleteDocument,
  updateDocumentStatus,
  moveDocument,
  copyDocument,
  getCompanyDocuments,
  getLegalDocuments,
};
