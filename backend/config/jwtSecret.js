const crypto = require('crypto');

// Login tokens are signed with this. Set JWT_SECRET on the server.
// Without it we derive a private value from the database address, never a
// fixed word from the code: with a known secret anyone could forge a login.
let cached = null;
const jwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (!cached) {
    console.warn('[AUTH] JWT_SECRET is not set, using a secret derived from MONGO_URI.');
    cached = process.env.MONGO_URI
      ? crypto.createHash('sha256').update(`myclaim-jwt:${process.env.MONGO_URI}`).digest('hex')
      : crypto.randomBytes(32).toString('hex');
  }
  return cached;
};

module.exports = jwtSecret;
