const Admin = require('../models/admin/Admin');
const Partner = require('../models/partner/Partner');
const Client = require('../models/client/Client');
const Employee = require('../models/employee/Employee');
const User = require('../models/User');

// Accounts live in 5 collections, so populate() (one collection) finds nobody
// for an employee, admin or partner. This fills `fields` (e.g. 'assignedTo',
// 'comments.user') of plain objects with { _id, name, email, role, department }.
const attachPeople = async (docs, fields) => {
  const list = (Array.isArray(docs) ? docs : [docs]).filter(Boolean);
  const spots = [];
  for (const doc of list) {
    for (const field of fields) {
      const [head, key] = field.split('.');
      const holders = key ? doc[head] || [] : [doc];
      holders.forEach((h) => h[key || head] && spots.push([h, key || head]));
    }
  }
  const ids = [...new Set(spots.map(([h, k]) => String(h[k]._id || h[k])))];
  if (ids.length) {
    const found = await Promise.all(
      [User, Client, Partner, Employee, Admin].map((M) =>
        M.find({ _id: { $in: ids } }, 'name email role department').lean())
    );
    const byId = new Map(found.flat().map((u) => [String(u._id), u]));
    spots.forEach(([h, k]) => { h[k] = byId.get(String(h[k]._id || h[k])) || null; });
  }
  return docs;
};

module.exports = attachPeople;
