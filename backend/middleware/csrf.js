const crypto = require('crypto');

const csrfTokens = new Map();

function generateCsrfToken(userId) {
  const token = crypto.randomBytes(32).toString('base64');
  csrfTokens.set(userId, { token, expiresAt: Date.now() + 3600000 });
  return token;
}

function validateCsrfToken(userId, token) {
  const stored = csrfTokens.get(userId);
  if (!stored || stored.token !== token) {
    return false;
  }
  if (stored.expiresAt < Date.now()) {
    csrfTokens.delete(userId);
    return false;
  }
  return true;
}

function csrfProtection(req, res, next) {
  if (req.method === 'GET' || req.method === 'OPTIONS') {
    return next();
  }

  const csrfToken = req.headers['x-csrf-token'];
  const userId = req.user?.userId;

  if (!csrfToken || !userId) {
    return res.status(403).json({ error: 'CSRF token missing' });
  }

  if (!validateCsrfToken(userId, csrfToken)) {
    return res.status(403).json({ error: 'Invalid or expired CSRF token' });
  }

  next();
}

module.exports = {
  generateCsrfToken,
  validateCsrfToken,
  csrfProtection
};