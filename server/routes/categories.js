import { Router } from 'express';
import { db } from '../store.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(db.getCategories());
});

export default router;
