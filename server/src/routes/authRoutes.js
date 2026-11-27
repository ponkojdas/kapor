import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db.js';
import { readSession, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, password_hash, role FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    const user = rows[0];
    if (!user || user.role !== 'admin' || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Invalid administrator credentials.' });
    }

    const token = jwt.sign(
      { sub: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );
    res.cookie('auth_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 8 * 60 * 60 * 1000,
    });
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to sign in.' });
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('auth_token', { httpOnly: true, sameSite: 'lax' });
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  const session = readSession(req);
  res.json({ user: session ? { id: session.sub, name: session.name, email: session.email, role: session.role } : null });
});

router.get('/admin-check', requireAdmin, (req, res) => {
  res.json({ user: req.user });
});

export default router;
