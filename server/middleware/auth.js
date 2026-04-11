import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const SECRET = process.env.JWT_SECRET;

if (!SECRET) {
  throw new Error('Критична помилка: JWT_SECRET не визначено в .env');
}

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

export function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'Не авторизований' });

  const token = header.replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Невалідний токен' });
  }
}

export function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (header) {
    const token = header.replace('Bearer ', '');
    try {
      req.user = jwt.verify(token, SECRET);
    } catch { /* empty */ }
  }
  next();
}