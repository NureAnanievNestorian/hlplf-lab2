import { Router } from 'express';
import { db } from '../store.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

router.post('/:articleId/comments', verifyToken, (req, res) => {
  const article = db.getArticleById(req.params.articleId);
  if (!article) return res.status(404).json({ error: 'Стаття не знайдена' });
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Текст коментаря обов\'язковий' });
  const comment = db.createComment({
    articleId: req.params.articleId,
    authorId: req.user.id,
    text,
  });
  res.status(201).json(comment);
});

export default router;
