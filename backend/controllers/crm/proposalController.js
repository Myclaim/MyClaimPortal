const Proposal = require('../../models/Proposal');
const { createActivityAndNotify } = require('../../utils/activityHelper');
const attachPeople = require('../../utils/attachPeople');
const Partner = require('../../models/partner/Partner');
const { isAdmin, same } = require('../../utils/accessScope');

// ─────────────────────────────────────────────
// SERVER-SIDE CACHE for Proposals
// ─────────────────────────────────────────────
let _proposalsCache = null;

const bustProposalsCache = () => { _proposalsCache = null; };

const clean = (v) => String(v || '').trim().toLowerCase();

// Proposals name people by text, so match on the name as well as the id.
// Returns a test: may this user see the proposal?
const proposalFilterFor = async (user) => {
  if (isAdmin(user)) return () => true;
  if (user.role === 'client') {
    const mine = [user.name, user.username, user.email].map(clean).filter(Boolean);
    return (p) => mine.includes(clean(p.clientName));
  }
  const team = user.role === 'super_partner'
    ? await Partner.find({ parent_id: user._id }, 'name').lean()
    : [];
  const people = [user, ...team];
  const names = people.map((x) => clean(x.name)).filter(Boolean);
  return (p) =>
    people.some((x) => same(p.createdBy, x) || same(p.assignedTo, x)) ||
    [p.partner, p.superPartner, p.assignUserName].some((n) => names.includes(clean(n)));
};

// @desc    Get all proposals
// @route   GET /api/proposals
// @access  Private
const getProposals = async (req, res) => {
  try {
    if (!_proposalsCache) {
      const proposals = await Proposal.find().sort({ createdAt: -1 }).lean();
      _proposalsCache = await attachPeople(proposals, ['createdBy', 'assignedTo']);
    }
    res.json(_proposalsCache.filter(await proposalFilterFor(req.user)));
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching proposals' });
  }
};

// @desc    Create new proposal
// @route   POST /api/proposals
// @access  Private
const createProposal = async (req, res) => {
  try {
    const { clientName, serviceRequest, category, priority, sendToUserType, assignUserName, assignedTo, superPartner, partner, admin, status, notes } = req.body;
    if (!clientName || !serviceRequest) {
      return res.status(400).json({ message: 'Please provide required fields (clientName, serviceRequest)' });
    }
    const attachmentPath = req.file ? `/uploads/${req.file.filename}` : (req.body.attachmentPath || null);
    const proposal = await Proposal.create({
      clientName, serviceRequest, category, priority, sendToUserType, assignUserName,
      assignedTo: assignedTo || null, superPartner, partner, admin,
      status: status || 'Draft', notes, attachmentPath, createdBy: req.user._id
    });
    bustProposalsCache();

    await createActivityAndNotify({
      action: `Proposal created for ${clientName} (${serviceRequest}) by ${req.user.name || 'User'}`,
      user: req.user,
      proposal,
      type: 'proposal_created'
    });

    res.status(201).json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error creating proposal' });
  }
};

// @desc    Update proposal
// @route   PATCH /api/proposals/:id
// @access  Private
const updateProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });

    const maySee = await proposalFilterFor(req.user);
    if (!maySee(proposal)) return res.status(403).json({ message: 'Not authorized for this proposal' });

    // A client can only accept or decline
    const fields = req.user.role === 'client'
      ? ['status']
      : ['clientName', 'serviceRequest', 'category', 'priority', 'sendToUserType', 'assignUserName', 'assignedTo', 'superPartner', 'partner', 'admin', 'status', 'notes'];
    fields.forEach(f => { if (req.body[f] !== undefined) proposal[f] = req.body[f]; });
    if (req.file) proposal.attachmentPath = `/uploads/${req.file.filename}`;

    await proposal.save();
    bustProposalsCache();

    const populated = await attachPeople(proposal.toObject(), ['createdBy', 'assignedTo']);

    await createActivityAndNotify({
      action: `Proposal updated for ${proposal.clientName} (${proposal.serviceRequest}) - Status: ${proposal.status} by ${req.user.name || 'User'}`,
      user: req.user,
      proposal: populated,
      type: 'proposal_created'
    });

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error updating proposal' });
  }
};

module.exports = { getProposals, createProposal, updateProposal };
