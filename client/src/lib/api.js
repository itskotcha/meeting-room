const TOKEN_KEY = 'roomwise_token';

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // เบราว์เซอร์บางแบบปิด localStorage ไว้ ก็ใช้งานได้แค่ในหน้านี้
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ไม่ต้องทำอะไร
    }
  },
};

/**
 * เรียก REST API ของเซิร์ฟเวอร์ แนบ JWT ให้อัตโนมัติ
 * ถ้าเซิร์ฟเวอร์ตอบ error จะโยน Error ที่มีข้อความภาษาไทยจากฝั่ง API
 */
export async function api(path, { method = 'GET', body } = {}) {
  const token = tokenStore.get();
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจว่ารัน API อยู่');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:expired'));
    const error = new Error(data.error || 'เกิดข้อผิดพลาด กรุณาลองใหม่');
    error.status = res.status;
    throw error;
  }
  return data;
}
