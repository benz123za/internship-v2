import { db } from '../../lib/db'; // นำเข้า Firestore instance
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'; // Firestore methods

export default async function handler(req, res) {
  if (req.method === 'POST') {
    // ดึง post_id จาก body ของคำขอ
    const { post_id } = req.body;

    if (!post_id) {
      return res.status(400).json({ error: 'Please provide post_id.' });
    }

    try {
      // สร้าง query สำหรับดึงคอมเมนต์ที่ตรงกับ post_id และเรียงลำดับตาม timestamp
      const commentsRef = collection(db, 'comments');
      const q = query(
        commentsRef,
        where('post_id', '==', post_id),
        orderBy('timestamp', 'asc')
      );

      // ดึงข้อมูลจาก Firestore
      const querySnapshot = await getDocs(q);

      // สร้าง array สำหรับเก็บคอมเมนต์
      const comments = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // ส่งข้อมูลคอมเมนต์กลับไป
      return res.status(200).json(comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
      return res.status(500).json({ error: 'Failed to fetch comments' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
