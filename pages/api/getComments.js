import { db } from '../../lib/db';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { post_id } = req.body;

    if (!post_id) {
      return res.status(400).json({ error: 'Please provide post_id.' });
    }

    try {
      // ดึงคอมเมนต์ที่ตรงกับ post_id และเรียงตาม timestamp
      const commentsRef = collection(db, 'comments');
      const q = query(
        commentsRef,
        where('post_id', '==', post_id),
        orderBy('timestamp', 'asc')
      );
      const querySnapshot = await getDocs(q);

      // รวบรวม usernames ทั้งหมดจากคอมเมนต์
      const usernames = [
        ...new Set(querySnapshot.docs.map((doc) => doc.data().username)),
      ];

      // Query หาผู้ใช้จากคอลเลคชัน users ที่มี username อยู่ใน usernames
      const usersRef = collection(db, 'users');
      const usersQuery = query(usersRef, where('username', 'in', usernames));
      const usersSnapshot = await getDocs(usersQuery);

      // สร้างแผนที่ (map) สำหรับเก็บข้อมูลผู้ใช้
      const userMap = {};
      usersSnapshot.docs.forEach((doc) => {
        userMap[doc.data().username] = {
          profile_image: doc.data().profile_image || null,
          username: doc.data().username || null,
        };
      });

      // รวมข้อมูลคอมเมนต์กับข้อมูลผู้ใช้
      const commentsWithUserInfo = querySnapshot.docs.map((doc) => {
        const commentData = doc.data();
        const userInfo = userMap[commentData.username] || {
          profile_image: null,
          username: 'Anonymous',
        };
        return {
          id: doc.id,
          ...commentData,
          userInfo,
        };
      });

      // ส่งข้อมูลคอมเมนต์และข้อมูลผู้ใช้กลับไป
      return res.status(200).json(commentsWithUserInfo);
    } catch (error) {
      console.error('Error fetching comments:', error);
      return res.status(500).json({ error: 'Failed to fetch comments' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
