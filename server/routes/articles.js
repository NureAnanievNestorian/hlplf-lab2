import { Router } from 'express';
import { db } from '../store.js';
import { verifyToken, optionalAuth } from '../middleware/auth.js';
import { cacheMiddleware, invalidateCache } from '../middleware/cache.js';

const router = Router();

router.get('/', cacheMiddleware('articles'), (req, res) => {
  const { search, categoryId } = req.query;
  const articles = db.getArticles({ search, categoryId });
  res.json(articles);
});

router.get('/:id', optionalAuth, (req, res) => {
  const article = db.getArticleById(req.params.id);
  if (!article) return res.status(404).json({ error: 'Стаття не знайдена' });
  const comments = db.getCommentsByArticle(article.id);
  res.json({ ...article, comments });
});

router.post('/', verifyToken, (req, res) => {
  const { title, content, categoryId } = req.body;
  if (!title || !content || !categoryId) return res.status(400).json({ error: 'Заповніть всі поля' });
  const article = db.createArticle({
    title,
    content,
    categoryId,
    authorId: req.user.id,
  });
  invalidateCache('articles');
  res.status(201).json(article);
});

router.delete('/:id', verifyToken, (req, res) => {
  const article = db.getArticleById(req.params.id);
  if (!article) return res.status(404).json({ error: 'Стаття не знайдена' });
  if (article.author_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Недостатньо прав' });
  }
  db.deleteArticle(req.params.id);
  invalidateCache('articles');
  res.json({ success: true });
});

export default router;
