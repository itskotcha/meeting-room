import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { badRequest, unauthorized } from '../errors.js';
import { signToken } from '../middleware/auth.js';

export default function authRoutes({ db, secret, auth }) {
  const router = Router();

  // POST /api/auth/login — เข้าสู่ระบบ ได้ JWT กลับไป
  router.post('/login', (req, res, next) => {
    const { username, password } = req.body ?? {};
    if (!username || !password) return next(badRequest('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'));

    const user = db.get('SELECT * FROM users WHERE username = ?', [String(username).trim()]);
    if (!user || !bcrypt.compareSync(String(password), user.password_hash)) {
      return next(unauthorized('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'));
    }

    return res.json({
      token: signToken(user, secret),
      user: { id: user.id, username: user.username, displayName: user.display_name, role: user.role },
    });
  });

  // GET /api/auth/me — ข้อมูลผู้ใช้จาก token ปัจจุบัน
  router.get('/me', auth, (req, res) => res.json({ user: req.user }));

  return router;
}
