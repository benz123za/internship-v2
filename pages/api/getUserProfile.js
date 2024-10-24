import { db } from '../../lib/db'; // Firestore instance
import { collection, getDocs, query, where } from 'firebase/firestore'; // Firestore methods

export default async function handler(req, res) {
  // ตรวจสอบว่า method เป็น POST หรือไม่
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  // ตรวจสอบว่าใน body ของ request มี username หรือ email มาหรือไม่
  const { username, email } = req.body;

  if (!username && !email) {
    return res.status(400).json({ error: 'โปรดระบุ username หรือ email' });
  }

  try {
    // สร้าง query สำหรับดึงข้อมูลจากคอลเลกชัน 'users'
    const usersRef = collection(db, 'users');
    let q;

    if (username) {
      // กรองเฉพาะที่ username ตรงกับ username
      q = query(usersRef, where('username', '==', username));
    } else if (email) {
      // กรองเฉพาะที่ email ตรงกับ email
      q = query(usersRef, where('email', '==', email));
    }

    // ดึงข้อมูลจาก Firestore
    const querySnapshot = await getDocs(q);

    // เก็บข้อมูลผู้ใช้ที่ได้จาก Firestore และลบฟิลด์ password
    const users = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      delete data.password; // ลบฟิลด์ password
      return {
        id: doc.id,
        ...data,
      };
    });

    // ส่งข้อมูลกลับไปยัง client
    return res.status(200).json({
      ok: true,
      message: 'ดึงข้อมูลสำเร็จ',
      data: users, // ส่งข้อมูลผู้ใช้กลับไป
    });
  } catch (error) {
    // จัดการข้อผิดพลาด
    console.error('Error fetching data:', error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
  }
}
