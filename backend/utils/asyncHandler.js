// Express 4 does not catch errors from async handlers: the request just hangs.
// This passes them to the error handler in server.js.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
