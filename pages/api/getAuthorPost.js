import { db } from '../../lib/db'; // Firestore instance
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore'; // Firestore methods

export default async function handler(req, res) {
  // ตรวจสอบว่า method เป็น POST หรือไม่
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  // ตรวจสอบว่าใน body ของ request มี author มาหรือไม่
  const { author } = req.body;
  if (!author) {
    return res.status(400).json({ error: 'โปรดระบุ author' });
  }

  try {
    // สร้าง query สำหรับดึงข้อมูลจากคอลเลกชัน 'posts' โดยกรองตาม author และเรียงลำดับตาม 'post_date'
    const postsRef = collection(db, 'posts');
    const q = query(
      postsRef,
      where('author', '==', author), // กรองเฉพาะโพสต์ที่ author ตรงกับ author
      orderBy('post_date', 'desc') // เรียงโพสต์ตามวันที่ (ล่าสุดก่อน)
    );

    // ดึงข้อมูลจาก Firestore
    const querySnapshot = await getDocs(q);

    // เก็บข้อมูลโพสต์ที่ได้จาก Firestore
    const posts = querySnapshot.docs.map((doc) => ({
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
