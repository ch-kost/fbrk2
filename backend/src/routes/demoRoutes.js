import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = Router();

router.get('/seller-or-admin', authMiddleware, roleMiddleware(['seller', 'admin']), (req, res) => {
  res.json({
    message: 'Маршрут доступен продавцу и администратору',
    user: req.user,
  });
});

router.get('/admin-only', authMiddleware, roleMiddleware(['admin']), (req, res) => {
  res.json({
    message: 'Маршрут доступен только администратору',
    user: req.user,
  });
});

export default router;
