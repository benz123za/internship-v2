import pool from '../../lib/db';
import bcrypt from 'bcrypt';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { username, password } = req.body;

    // ตรวจสอบข้อมูลที่จำเป็น
    if (!username || !password) {
      return res.status(400).json({ error: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
    }

    try {
      // ค้นหาผู้ใช้ในฐานข้อมูลตามชื่อผู้ใช้
      const [rows] = await pool.query(
        'SELECT * FROM users WHERE username = ?',
        [username]
      );

      if (rows.length === 0) {
        // หากไม่พบผู้ใช้
        return res
          .status(401)
          .json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
      }

      const user = rows[0];

      // ตรวจสอบรหัสผ่านโดยใช้ bcrypt
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        // หากรหัสผ่านไม่ตรงกัน
        return res
          .status(401)
          .json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
      }

      // หากเข้าสู่ระบบสำเร็จ
      return res.status(200).json({
        ok: true, // เพิ่มค่า ok: true เพื่อใช้ในการตรวจสอบฝั่งไคลเอนต์
        message: 'เข้าสู่ระบบสำเร็จ',
        user: {
          id: user.id,
          username: user.username,
          nickname: user.nickname, // เพิ่ม nickname
          email: user.email,
          profile_image: user.profile_image, // เพิ่ม profile_image
        },
      });
    } catch (error) {
      // จัดการข้อผิดพลาด
      console.error('Error during login:', error);
      return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' });
    }
  } else {
    // หาก method ไม่ใช่ POST
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
