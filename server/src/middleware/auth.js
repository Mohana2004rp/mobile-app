import jwt from 'jsonwebtoken';

function getSecret() {
  return process.env.JWT_SECRET || 'careerpath_dev_secret_key_2026';
}

export function signToken(user) {
  return jwt.sign({ userId: String(user._id || user.id), email: user.email }, getSecret(), {
    expiresIn: '7d',
  });
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication token required.' });
  }
  try {
    const decoded = jwt.verify(token, getSecret());
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}
