const jwt = require('jsonwebtoken');
const jwtSecret = require('../config/jwtSecret');
const { findAccount, isBlocked } = require('../middleware/authMiddleware');
const { jsonReplacer } = require('./privateFiles');
const { isAdmin, partnerIdsOf, clientIdsOf } = require('./accessScope');

const SCOPE_TTL_MS = 60 * 1000;

const scopeOf = async (user) =>
  new Set([user._id, ...(await partnerIdsOf(user)), ...(await clientIdsOf(user))].map(String));

// Live updates carry client names, phones and ticket details. Only logged-in
// sockets may connect; admins get everything, everybody else only the updates
// that mention them or an account under them.
const secureLiveUpdates = (io) => {
  io.use(async (socket, next) => {
    try {
      const { id } = jwt.verify(socket.handshake.auth?.token, jwtSecret());
      const user = await findAccount(id);
      if (!user || isBlocked(user)) return next(new Error('Not authorized'));
      socket.data.user = user;
      next();
    } catch (error) {
      next(new Error('Not authorized'));
    }
  });

  io.emit = (event, data) => {
    const payload = data && JSON.parse(JSON.stringify(data, jsonReplacer));
    const ids = JSON.stringify(payload ?? null).match(/\b[0-9a-f]{24}\b/g) || [];
    for (const socket of io.sockets.sockets.values()) {
      const { user } = socket.data;
      if (isAdmin(user)) {
        socket.emit(event, payload);
        continue;
      }
      (async () => {
        if (!socket.data.scope || Date.now() - socket.data.scopeAt > SCOPE_TTL_MS) {
          socket.data.scope = await scopeOf(user);
          socket.data.scopeAt = Date.now();
        }
        if (ids.some((id) => socket.data.scope.has(id))) socket.emit(event, payload);
      })().catch((error) => console.error('[Live updates]', error.message));
    }
    return true;
  };
};

module.exports = secureLiveUpdates;
