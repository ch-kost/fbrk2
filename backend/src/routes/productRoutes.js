import { Router } from 'express';
import { readDb, writeDb, nextId } from '../data/db.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = Router();

router.post('/', authMiddleware, roleMiddleware(['seller', 'admin']), (req, res) => {
  const { title, category, description, price } = req.body;

  if (!title || !category || !description || typeof price !== 'number') {
    return res.status(400).json({ error: 'title, category, description and numeric price are required' });
  }

  const db = readDb();
  const product = {
    id: nextId(db, 'products'),
    title,
    category,
    description,
    price,
    createdBy: req.user.id,
    createdAt: new Date().toISOString(),
  };

  db.products.push(product);
  writeDb(db);
  return res.status(201).json(product);
});

router.get('/', authMiddleware, roleMiddleware(['user', 'seller', 'admin']), (req, res) => {
  const db = readDb();
  return res.json(db.products);
});

router.get('/:id', authMiddleware, roleMiddleware(['user', 'seller', 'admin']), (req, res) => {
  const db = readDb();
  const product = db.products.find((item) => item.id === req.params.id);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json(product);
});

router.put('/:id', authMiddleware, roleMiddleware(['seller', 'admin']), (req, res) => {
  const db = readDb();
  const index = db.products.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const current = db.products[index];
  const updated = {
    ...current,
    title: req.body.title ?? current.title,
    category: req.body.category ?? current.category,
    description: req.body.description ?? current.description,
    price: typeof req.body.price === 'number' ? req.body.price : current.price,
    updatedAt: new Date().toISOString(),
  };

  db.products[index] = updated;
  writeDb(db);
  return res.json(updated);
});

router.delete('/:id', authMiddleware, roleMiddleware(['admin']), (req, res) => {
  const db = readDb();
  const exists = db.products.some((item) => item.id === req.params.id);

  if (!exists) {
    return res.status(404).json({ error: 'Product not found' });
  }

  db.products = db.products.filter((item) => item.id !== req.params.id);
  writeDb(db);
  return res.json({ message: 'Product deleted' });
});

export default router;

