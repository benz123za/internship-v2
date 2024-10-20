import { db } from '../../lib/db'; // Import Firestore instance
import { collection, addDoc, doc, getDoc } from 'firebase/firestore'; // Firestore methods

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { post_id, username, comment_text } = req.body;

    if (!post_id || !comment_text) {
      return res
        .status(400)
        .json({ error: 'Please provide post_id and comment_text.' });
    }

    try {
      // ตรวจสอบว่า post_id มีอยู่ในคอลเลกชัน 'posts' หรือไม่
      const postRef = doc(db, 'posts', post_id);
      const postSnapshot = await getDoc(postRef);

      if (!postSnapshot.exists()) {
        return res
          .status(400)
          .json({ error: 'The specified post_id does not exist.' });
      }

      // บันทึกความคิดเห็นลงในคอลเลกชัน 'comments'
      const docRef = await addDoc(collection(db, 'comments'), {
        post_id,
        username: username || 'Anonymous',
        comment_text,
        timestamp: new Date(), // เพิ่ม timestamp
        likes: 0, // ค่าเริ่มต้นสำหรับ likes
      });

      // ส่งสถานะ 201 พร้อมกับ ID ของความคิดเห็นที่ถูกสร้าง
      return res
        .status(201)
        .json({ id: docRef.id, message: 'Comment created successfully' });
    } catch (error) {
      console.error('Error creating comment:', error);
      return res.status(500).json({ error: 'Failed to create comment' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
