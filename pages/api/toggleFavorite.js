// pages/api/toggleFavorite.js
import { db } from '../../lib/db'; // Import Firestore instance
import {
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore'; // Firestore methods

export default async function handler(req, res) {
  // ตรวจสอบ method ว่าเป็น POST เท่านั้น
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const { username, postId } = req.body; // รับข้อมูล username และ postId จาก body

    // ตรวจสอบว่ามีการส่ง username และ postId มาหรือไม่
    if (!username || !postId) {
      return res
        .status(400)
        .json({ error: 'Username and postId are required' });
    }

    // Query ข้อมูล user จาก Firestore โดยใช้ username
    const usersRef = collection(db, 'users');
    const userQuery = query(usersRef, where('username', '==', username));
    const userSnapshot = await getDocs(userQuery);

    // ตรวจสอบว่ามี user อยู่ใน Firestore หรือไม่
    if (userSnapshot.empty) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userDoc = userSnapshot.docs[0]; // ใช้เอกสารแรกที่ตรงกับ username
    const userData = userDoc.data();

    // ตรวจสอบว่ามี postId อยู่ใน favorites ของ user หรือไม่
    const isFavorited = userData.favorites?.includes(postId);

    if (isFavorited) {
      // หาก postId อยู่ใน favorites ให้ลบออก (unfavorite)
      await updateDoc(userDoc.ref, {
        favorites: arrayRemove(postId),
      });

      return res.status(200).json({ message: 'Post unfavorited successfully' });
    } else {
      // หาก postId ไม่อยู่ใน favorites ให้เพิ่มเข้าไป (favorite)
      await updateDoc(userDoc.ref, {
        favorites: arrayUnion(postId),
      });

      return res.status(200).json({ message: 'Post favorited successfully' });
    }
  } catch (error) {
    // จัดการข้อผิดพลาด
    console.error('Error processing favorite/unfavorite:', error);
    return res.status(500).json({
      error: 'An error occurred while processing favorite/unfavorite',
    });
  }
}
