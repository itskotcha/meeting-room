import jwt from 'jsonwebtoken';
import { forbidden, unauthorized } from '../errors.js';

export function signToken(user, secret) {
  return jwt.sign({ sub: user.id, role: user.role }, secret, { expiresIn: '8h' });
}

/** ตรวจ JWT จาก header Authorization: Bearer <token> แล้วแนบ req.user */
export function requireAuth(db, secret) {
  return (req, res, next) => {
    const header = req.get('authorization') ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) return next(unauthorized());

    try {
      const payload = jwt.verify(token, secret);
      const user = db.get('SELECT id, username, display_name, role FROM users WHERE id = ?', [payload.sub]);
      if (!user) return next(unauthorized());
      req.user = { id: user.id, username: user.username, displayName: user.display_name, role: user.role };
      return next();
    } catch {
      return next(unauthorized('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่'));
    }
  };
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') return next(forbidden('เฉพาะผู้ดูแลระบบเท่านั้น'));
  return next();
}
