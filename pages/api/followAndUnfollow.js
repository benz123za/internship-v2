import { db } from '../../lib/db'; // Import Firestore instance
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore'; // Firestore methods

export default async function handler(req, res) {
  // ตรวจสอบว่า method เป็น POST หรือไม่
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const { username, email, target } = req.body; // เพิ่ม email เข้ามาใน body
    console.log(username, email, target);
    // ตรวจสอบว่า target มีการส่งมาหรือไม่
    if (!target) {
      return res.status(400).json({ error: 'Target is required' });
    }

    // ตรวจสอบว่าอย่างน้อยต้องมี username หรือ email ส่งเข้ามา
    if (!username && !email) {
      return res.status(400).json({ error: 'Username or Email is required' });
    }

    const identifierType = email ? 'email' : 'username'; // ใช้ email ถ้ามี ไม่เช่นนั้นใช้ username
    const identifierValue = email || username; // ค่าที่จะใช้ในการค้นหา

    // Query ข้อมูลของ target จาก Firestore
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', target)); // ค้นหาเป้าหมาย (target)

    // ดึงข้อมูลของ target จาก Firestore
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return res.status(404).json({ error: 'Target user not found' });
    }

    const targetUser = querySnapshot.docs[0].data(); // ดึงข้อมูลของ target user
    const targetDocId = querySnapshot.docs[0].id; // เก็บ ID ของ target doc

    // Query ข้อมูลของ current user โดยใช้ email หรือ username
    const currentUserQuery = query(
      usersRef,
      where(identifierType, '==', identifierValue)
    );
    const currentUserSnapshot = await getDocs(currentUserQuery);

    if (currentUserSnapshot.empty) {
      return res.status(404).json({ error: 'Current user not found' });
    }

    const currentUser = currentUserSnapshot.docs[0].data(); // ข้อมูลของ current user
    const currentDocId = currentUserSnapshot.docs[0].id; // เก็บ ID ของ current user

    const isFollowing = currentUser.following?.includes(target); // เช็คว่าติดตามแล้วหรือยัง

    if (isFollowing) {
      // หากติดตามแล้ว ให้ทำการเลิกติดตาม (remove)
      await updateDoc(doc(db, 'users', currentDocId), {
        following: arrayRemove(target),
      });

      // อัพเดทใน doc ของ target user เพื่อลดจำนวน follower
      await updateDoc(doc(db, 'users', targetDocId), {
        followers: arrayRemove(identifierValue),
      });

      return res.status(200).json({ message: 'Unfollowed successfully' });
    } else {
      // หากยังไม่ติดตาม ให้ทำการติดตาม (add)
      await updateDoc(doc(db, 'users', currentDocId), {
        following: arrayUnion(target),
      });

      // อัพเดทใน doc ของ target user เพื่อเพิ่มจำนวน follower
      await updateDoc(doc(db, 'users', targetDocId), {
        followers: arrayUnion(identifierValue),
      });

      return res.status(200).json({ message: 'Followed successfully' });
    }
  } catch (error) {
    // จัดการข้อผิดพลาด
    console.error('Error processing follow/unfollow:', error);
    return res
      .status(500)
      .json({ error: 'An error occurred while processing follow/unfollow' });
  }
}
