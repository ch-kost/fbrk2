import { Router } from 'express';
import bcrypt from 'bcrypt';
import { readDb, writeDb, nextId } from '../data/db.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/tokens.js';

const router = Router();
const PUBLIC_ROLES = ['user', 'seller'];

function publicUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

router.post('/register', async (req, res) => {
  const { email, first_name, last_name, password, role } = req.body;

  if (!email || !first_name || !last_name || !password) {
    return res.status(400).json({ error: 'email, first_name, last_name and password are required' });
  }

  const db = readDb();
  const exists = db.users.some((user) => user.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(409).json({ error: 'Email already exists' });
  }

  const safeRole = PUBLIC_ROLES.includes(role) ? role : 'user';
  const passwordHash = await bcrypt.hash(password, 10);

  const user = {
    id: nextId(db, 'users'),
    email,
    first_name,
    last_name,
    passwordHash,
    role: safeRole,
    isBlocked: false,
    createdAt: new Date().toISOString(),
  };

  db.users.push(user);
  writeDb(db);

  return res.status(201).json(publicUser(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  const db = readDb();
  const user = db.users.find((item) => item.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  if (user.isBlocked) {
    return res.status(403).json({ error: 'User is blocked' });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  db.refreshTokens = db.refreshTokens.filter((item) => item.userId !== user.id);
  db.refreshTokens.push({ token: refreshToken, userId: user.id, createdAt: new Date().toISOString() });
  writeDb(db);

  return res.json({ accessToken, refreshToken, user: publicUser(user) });
});

router.post('/refresh', (req, res) => {
  const headerToken = req.headers['x-refresh-token'];
  const bodyToken = req.body?.refreshToken;
  const refreshToken = headerToken || bodyToken;

  if (!refreshToken) {
    return res.status(400).json({ error: 'refreshToken is required in x-refresh-token header or body' });
  }

  const db = readDb();
  const stored = db.refreshTokens.find((item) => item.token === refreshToken);
  if (!stored) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }

  try {
    const payload = verifyRefreshToken(refreshToken);
    const user = db.users.find((item) => item.id === payload.sub);

    if (!user || user.isBlocked) {
      return res.status(401).json({ error: 'User not found or blocked' });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    db.refreshTokens = db.refreshTokens.filter((item) => item.token !== refreshToken);
    db.refreshTokens.push({ token: newRefreshToken, userId: user.id, createdAt: new Date().toISOString() });
    writeDb(db);

    return res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
});

router.get('/me', authMiddleware, (req, res) => {
  return res.json(publicUser(req.user));
});

export default router;

