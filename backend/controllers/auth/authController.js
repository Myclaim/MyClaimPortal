const Admin = require('../../models/admin/Admin');
const Partner = require('../../models/partner/Partner');
const Client = require('../../models/client/Client');
const Employee = require('../../models/employee/Employee');
const User = require('../../models/User'); // Keep for backward compat

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { isBlocked } = require('../../middleware/authMiddleware');

const generateToken = (id) => {
  return jwt.sign({ id }, require('../../config/jwtSecret')(), {
    expiresIn: '30d',
  });
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const authUser = async (req, res) => {
  try {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Please enter your ID and password' });
  }
  const loginId = String(email).trim().toLowerCase();
  const safeId = escapeRegex(loginId);

  const emailQuery = { 
    $or: [
      { email: { $regex: new RegExp('^' + safeId + '$', 'i') } }, 
      { username: loginId },
      { client_id_ref: { $regex: new RegExp('^' + safeId + '$', 'i') } }
    ] 
  };
  
  // Search across all role-specific models/collections
  let user = await Admin.findOne(emailQuery);
  if (!user) user = await Partner.findOne(emailQuery);
  if (!user) user = await Client.findOne(emailQuery);
  if (!user) user = await Employee.findOne(emailQuery);
  if (!user) user = await User.findOne(emailQuery); // Fallback to original

  if (user && (await bcrypt.compare(password, user.password))) {
    if (isBlocked(user)) {
      return res.status(403).json({ message: 'This account is inactive. Please contact the admin.' });
    }
    const Activity = require('../../models/Activity');
    await Activity.create({
      action: `User ${user.name || email} logged in`,
      user: user._id,
    });
    const userData = user.toObject();
    delete userData.password;
    res.json({
      ...userData,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: 'Invalid credentials. Use Email or Username' });
  }
  } catch (error) {
    console.error('[AUTH] Login failed:', error.message);
    res.status(500).json({ message: 'Login is temporarily unavailable. Please try again in a minute.' });
  }
};

module.exports = { authUser };
