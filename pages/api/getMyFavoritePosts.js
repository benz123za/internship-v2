import { db } from '../../lib/db'; // Firestore instance
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
  orderBy,
} from 'firebase/firestore'; // Firestore methods

export default async function handler(req, res) {
  // ตรวจสอบว่า method เป็น POST หรือไม่
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  // ตรวจสอบว่าใน body ของ request มี username มาหรือไม่
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: 'โปรดระบุ username' });
  }

  try {
    // สร้าง query สำหรับดึงข้อมูล user จากคอลเลกชัน 'users' โดยกรองตาม username
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', username)); // กรองเฉพาะที่ username ตรงกับ username

    // ดึงข้อมูลผู้ใช้จาก Firestore
    const querySnapshot = await getDocs(q);

    // ตรวจสอบว่าพบผู้ใช้หรือไม่
    if (querySnapshot.empty) {
      return res.status(404).json({ error: 'ไม่พบข้อมูลผู้ใช้' });
    }

    // ดึงข้อมูลผู้ใช้จากเอกสารแรก (กรณี username เป็นเอกสารเดียว)
    const userDoc = querySnapshot.docs[0];
    const userData = userDoc.data();

    const { favorites } = userData; // ดึง field favorites จาก user

    // ตรวจสอบว่ามี favorites หรือไม่
    if (!favorites || favorites.length === 0) {
      return res
        .status(200)
        .json({ message: 'ไม่มีโพสต์ใน favorites', data: [] });
    }

    // สร้าง query สำหรับดึงโพสต์จาก collection 'posts' ที่ตรงกับ post_id ใน favorites
    const postsRef = collection(db, 'posts');
    const qPosts = query(
      postsRef,
      where('__name__', 'in', favorites), // กรองเฉพาะโพสต์ที่อยู่ใน favorites
      orderBy('post_date', 'desc') // เรียงโพสต์ตามวันที่ (ล่าสุดก่อน)
    );

    // ดึงข้อมูลโพสต์จาก Firestore
    const postsSnapshot = await getDocs(qPosts);

    // เก็บข้อมูลโพสต์ที่ได้จาก Firestore
    const posts = postsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // ส่งข้อมูลกลับไปยัง client
    return res.status(200).json({
      ok: true,
      message: 'ดึงข้อมูลสำเร็จ',
      data: posts, // ส่งข้อมูลโพสต์กลับไป
    });
  } catch (error) {
    // จัดการข้อผิดพลาด
    console.error('Error fetching data:', error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
  }
}
