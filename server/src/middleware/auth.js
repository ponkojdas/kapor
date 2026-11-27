import jwt from 'jsonwebtoken';

export function readSession(req) {
  const token = req.cookies?.auth_token;
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

export function requireAuth(req, res, next) {
  const session = readSession(req);
  if (!session) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  req.user = session;
  next();
}

export function requireAdmin(req, res, next) {
  const session = readSession(req);
  if (!session) {
    return res.status(401).json({ message: 'Authentication required.' });
  }
  if (session.role !== 'admin') {
    return res.status(403).json({ message: 'Administrator access required.' });
  }
  req.user = session;
  next();
}
