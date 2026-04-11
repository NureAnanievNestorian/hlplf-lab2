import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../store.js';
import { signToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Заповніть всі поля' });
  if (db.findUserByUsername(username)) return res.status(400).json({ error: 'Користувач вже існує' });
  const user = db.createUser(username, password);
  const token = signToken({ id: user.id, username: user.username, role: user.role });
  res.json({ token, username: user.username, role: user.role });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.findUserByUsername(username);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Невірний логін або пароль' });
  }
  const token = signToken({ id: user.id, username: user.username, role: user.role });
  res.json({ token, username: user.username, role: user.role });
});

export default router;
