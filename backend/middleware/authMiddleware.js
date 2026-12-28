const jwt = require('jsonwebtoken');
const jwtSecret = require('../config/jwtSecret');
const Admin = require('../models/admin/Admin');
const Partner = require('../models/partner/Partner');
const Client = require('../models/client/Client');
const Employee = require('../models/employee/Employee');
const User = require('../models/User');

// Simple in-memory auth cache to avoid DB hit on every request
// Cache: { token -> { user, expiresAt } }
const authCache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minute cache

const cleanupCache = () => {
  const now = Date.now();
  for (const [key, val] of authCache.entries()) {
    if (val.expiresAt < now) authCache.delete(key);
  }
};
setInterval(cleanupCache, 60 * 1000); // cleanup every minute

// Accounts live in 5 collections: look in all of them in parallel
const findAccount = async (id) => {
  const found = await Promise.all(
    [Admin, Partner, Client, Employee, User].map((M) => M.findById(id).select('-password').lean())
  );
  return found.find(Boolean) || null;
};

// Inactive accounts may not log in or go on working. The super admin is never
// blocked, so nobody can lock the whole company out by mistake.
const isBlocked = (user) => user.is_active === false && user.role !== 'super_admin';

const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

  // Serve from cache if available (avoids DB hit on every request)
  const cached = authCache.get(token);
  if (cached && cached.expiresAt > Date.now()) {
    req.user = cached.user;
    return next();
  }

  let decoded;
  try {
    decoded = jwt.verify(token, jwtSecret());
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }

  let user;
  try {
    user = await findAccount(decoded.id);
  } catch (error) {
    // The portal logs people out on 401: a database hiccup must not do that
    console.error('[AUTH]', error.message);
    return res.status(503).json({ message: 'Service is temporarily unavailable. Please try again.' });
  }
  if (!user) return res.status(401).json({ message: 'Not authorized, user not found' });
  if (isBlocked(user)) return res.status(401).json({ message: 'This account is inactive.' });

  authCache.set(token, { user, expiresAt: Date.now() + CACHE_TTL_MS });
  req.user = user;
  next();
};

// Call after an account is changed or deleted, so old rights do not live on in the cache
const forgetAccount = (id) => {
  for (const [token, { user }] of authCache.entries()) {
    if (String(user._id) === String(id)) authCache.delete(token);
  }
};

const admin = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'super_admin')) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

// Strictly Super Admin only — regular admin role is rejected
const superAdminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'super_admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Super Admin only.' });
  }
};

const adminOrSuperPartner = (req, res, next) => {
  if (req.user && (['admin', 'super_admin', 'super_partner', 'partner'].includes(req.user.role))) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized for this action' });
  }
};

// Website Content (public site reviews / blogs / news): super admin or a content editor
const websiteEditor = (req, res, next) => {
  if (req.user && ['super_admin', 'content_editor'].includes(req.user.role)) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized to edit website content' });
  }
};

module.exports = { findAccount, isBlocked, forgetAccount, protect, admin, superAdminOnly, adminOrSuperPartner, websiteEditor };
