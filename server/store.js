import bcrypt from 'bcryptjs';
import { sqlite } from './db.js';

export const db = {
  // ── Categories ──────────────────────────────────────────────────────────────
  getCategories() {
    return sqlite.prepare('SELECT * FROM categories ORDER BY id').all();
  },

  // ── Users ────────────────────────────────────────────────────────────────────
  createUser(username, password) {
    const passwordHash = bcrypt.hashSync(password, 10);
    const result = sqlite
      .prepare("INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'user')")
      .run(username, passwordHash);
    return this.findUserById(result.lastInsertRowid);
  },

  findUserByUsername(username) {
    return sqlite.prepare('SELECT * FROM users WHERE username = ?').get(username);
  },

  findUserById(id) {
    return sqlite.prepare('SELECT * FROM users WHERE id = ?').get(id);
  },

  // ── Helpers ──────────────────────────────────────────────────────────────────
  _mapArticle(row) {
    if (!row) return null;
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      categoryId: row.category_id,
      categoryName: row.category_name,
      authorId: row.author_id,
      authorName: row.author_name,
      createdAt: row.created_at,
    };
  },

  _mapComment(row) {
    if (!row) return null;
    return {
      id: row.id,
      articleId: row.article_id,
      authorId: row.author_id,
      authorName: row.author_name,
      text: row.text,
      createdAt: row.created_at,
    };
  },

  // ── Articles ─────────────────────────────────────────────────────────────────
  getArticles({ search, categoryId } = {}) {
    let sql = `
      SELECT a.*, u.username AS author_name, c.name AS category_name
      FROM articles a
      JOIN users u ON u.id = a.author_id
      JOIN categories c ON c.id = a.category_id
      WHERE 1=1
    `;
    const params = [];

    if (categoryId) {
      sql += ' AND a.category_id = ?';
      params.push(Number(categoryId));
    }
    if (search) {
      sql += ' AND (a.title LIKE ? OR a.content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY a.created_at DESC';
    return sqlite.prepare(sql).all(...params).map((r) => this._mapArticle(r));
  },

  getArticleById(id) {
    const row = sqlite
      .prepare(`
        SELECT a.*, u.username AS author_name, c.name AS category_name
        FROM articles a
        JOIN users u ON u.id = a.author_id
        JOIN categories c ON c.id = a.category_id
        WHERE a.id = ?
      `)
      .get(Number(id));
    return this._mapArticle(row);
  },

  createArticle({ title, content, categoryId, authorId }) {
    const result = sqlite
      .prepare('INSERT INTO articles (title, content, category_id, author_id) VALUES (?, ?, ?, ?)')
      .run(title, content, Number(categoryId), authorId);
    return this.getArticleById(result.lastInsertRowid);
  },

  deleteArticle(id) {
    const result = sqlite.prepare('DELETE FROM articles WHERE id = ?').run(Number(id));
    return result.changes > 0;
  },

  // ── Comments ─────────────────────────────────────────────────────────────────
  getCommentsByArticle(articleId) {
    return sqlite
      .prepare(`
        SELECT c.*, u.username AS author_name
        FROM comments c
        JOIN users u ON u.id = c.author_id
        WHERE c.article_id = ?
        ORDER BY c.created_at ASC
      `)
      .all(Number(articleId))
      .map((r) => this._mapComment(r));
  },

  createComment({ articleId, authorId, text }) {
    const result = sqlite
      .prepare('INSERT INTO comments (article_id, author_id, text) VALUES (?, ?, ?)')
      .run(Number(articleId), authorId, text);
    const row = sqlite
      .prepare(`
        SELECT c.*, u.username AS author_name
        FROM comments c
        JOIN users u ON u.id = c.author_id
        WHERE c.id = ?
      `)
      .get(result.lastInsertRowid);
    return this._mapComment(row);
  },
};
