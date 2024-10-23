import { db } from '../../lib/db'; // นำเข้า Firestore instance
import { collection, addDoc } from 'firebase/firestore'; // Firebase Firestore methods

export default async function handler(req, res) {
  if (req.method === 'POST') {
    // Extracting necessary fields from the request body
    const { title, content, author, category, tags, views, status, image_url } =
      req.body;
    
    // Capture the current date and username (assuming username is provided in the request body)
    const post_date = new Date(); // Get the current date and time
    const username = req.body.author || 'Anonymous'; // Use 'Anonymous' if username is not provided

    try {
      // บันทึกข้อมูลลงใน Firestore collection 'posts'
      const docRef = await addDoc(collection(db, 'posts'), {
        title,
        content,
        author: username, // ใช้ username แทน author ที่ได้รับจาก request
        post_date,
        category,
        tags,
        views: views || 0, // ถ้าไม่มีกำหนดค่า views ให้ใช้ค่าเริ่มต้นเป็น 0
        status,
        image_url,
      });

      // ส่งสถานะ 201 พร้อมกับ ID ของโพสต์ที่ถูกสร้างใหม่ใน Firestore
      res
        .status(201)
        .json({ id: docRef.id, message: 'Post created successfully' });
    } catch (error) {
      console.error('Error creating post:', error);
      res.status(500).json({ error: 'Failed to create post' });
    }
  } else {
    // ถ้า method ไม่ใช่ POST ให้ส่งสถานะ 405
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
