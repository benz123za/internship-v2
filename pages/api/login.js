import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { username, password } = req.body;

    // ตรวจสอบข้อมูลที่จำเป็น
    if (!username || !password) {
      return res.status(400).json({ error: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
    }

    try {
      // ค้นหาผู้ใช้ใน Firestore โดยใช้ username
      const q = query(
        collection(db, 'users'),
        where('username', '==', username)
      );
      const querySnapshot = await getDocs(q);

      // ตรวจสอบว่ามีผู้ใช้หรือไม่
      if (querySnapshot.empty) {
        return res
          .status(401)
          .json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
      }

      // ดึงข้อมูลผู้ใช้
      const userDoc = querySnapshot.docs[0];
      const user = userDoc.data();

      // ตรวจสอบรหัสผ่านโดยใช้ bcrypt
      const passwordMatch = await bcrypt.compare(password, user.password);

      if (!passwordMatch) {
        return res
          .status(401)
          .json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
      }

      // หากเข้าสู่ระบบสำเร็จ ส่งข้อมูลผู้ใช้กลับไป
      return res.status(200).json({
        ok: true,
        message: 'เข้าสู่ระบบสำเร็จ',
        user: {
          id: userDoc.id,
          username: user.username,
          email: user.email,
          profile_image: user.profile_image, // ใช้รูปภาพโปรไฟล์ถ้ามี
        },
      });
    } catch (error) {
      console.error('Error during login:', error.message);
      return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' });
    }
  } else {
    // หาก method ไม่ใช่ POST
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
