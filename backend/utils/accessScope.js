const Client = require('../models/client/Client');
const Partner = require('../models/partner/Partner');

const ADMINS = ['admin', 'super_admin'];
const isAdmin = (user) => ADMINS.includes(user?.role);
const same = (a, b) => Boolean(a && b) && String(a._id || a) === String(b._id || b);

// The partner's own id, plus the partners under a super partner
const partnerIdsOf = async (user) => {
  if (user.role === 'partner') return [user._id];
  if (user.role !== 'super_partner') return [];
  const subs = await Partner.find({ parent_id: user._id }, '_id').lean();
  return [user._id, ...subs.map((p) => p._id)];
};

const clientIdsOf = async (user) => {
  const partnerIds = await partnerIdsOf(user);
  if (!partnerIds.length) return [];
  const clients = await Client.find({ parent_id: { $in: partnerIds } }, '_id').lean();
  return clients.map((c) => c._id);
};

// May this user see or change the account `id` (a client, or a partner in the network)?
// Admins and employees are staff and work with every client.
const canAccessUser = async (user, id) => {
  if (!id) return false;
  if (isAdmin(user) || user.role === 'employee' || same(user, id)) return true;
  const ids = [...(await partnerIdsOf(user)), ...(await clientIdsOf(user))];
  return ids.some((x) => same(x, id));
};

const canAccessTicket = async (user, ticket) => {
  if (isAdmin(user)) return true;
  if (user.role === 'employee') return same(ticket.assignedTo, user) || same(ticket.createdBy, user);
  if (user.role === 'client') return same(ticket.client, user);
  return same(ticket.createdBy, user) || canAccessUser(user, ticket.client);
};

const canAccessLead = async (user, lead) => {
  if (isAdmin(user)) return true;
  if (same(lead.sourceUserId, user)) return true;
  return (await partnerIdsOf(user)).some((x) => same(x, lead.sourceUserId));
};

module.exports = { isAdmin, same, partnerIdsOf, clientIdsOf, canAccessUser, canAccessTicket, canAccessLead };
