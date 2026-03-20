import { Router } from 'express';
import { readDb, writeDb } from '../data/db.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = Router();

function publicUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

router.use(authMiddleware, roleMiddleware(['admin']));

router.get('/', (req, res) => {
  const db = readDb();
  return res.json(db.users.map(publicUser));
});

router.get('/:id', (req, res) => {
  const db = readDb();
  const user = db.users.find((item) => item.id === req.params.id);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.json(publicUser(user));
});

router.put('/:id', (req, res) => {
  const db = readDb();
  const index = db.users.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const current = db.users[index];
  const nextRole = ['user', 'seller', 'admin'].includes(req.body.role) ? req.body.role : current.role;
  const updated = {
    ...current,
    email: req.body.email ?? current.email,
    first_name: req.body.first_name ?? current.first_name,
    last_name: req.body.last_name ?? current.last_name,
    role: nextRole,
    isBlocked: typeof req.body.isBlocked === 'boolean' ? req.body.isBlocked : current.isBlocked,
    updatedAt: new Date().toISOString(),
  };

  db.users[index] = updated;
  writeDb(db);
  return res.json(publicUser(updated));
});

router.delete('/:id', (req, res) => {
  const db = readDb();
  const index = db.users.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  db.users[index].isBlocked = true;
  db.users[index].updatedAt = new Date().toISOString();
  db.refreshTokens = db.refreshTokens.filter((item) => item.userId !== req.params.id);
  writeDb(db);

  return res.json({ message: 'User blocked' });
});

export default router;
