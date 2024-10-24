import { db } from '../../lib/db'; // นำเข้า Firestore instance
import { collection, query, where, getDocs } from 'firebase/firestore'; // ฟังก์ชัน Firestore

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { searchQuery } = req.body;

  if (!searchQuery) {
    return res.status(400).json({ error: 'Missing search query' });
  }

  try {
    // สร้าง query สำหรับค้นหาผู้ใช้ในคอลเลกชัน "users" ที่ตรงกับเงื่อนไข
    const usersRef = collection(db, 'users');
    
    // เงื่อนไขการค้นหา: username ที่เท่ากับ หรือมีค่าน้อยกว่า/เท่ากับ searchQuery
    const q = query(
      usersRef,
      where('username', '>=', searchQuery), // ค้นหาที่ >= searchQuery
      where('username', '<=', searchQuery + '\uf8ff') // ใช้ '\uf8ff' สำหรับการค้นหาช่วง
    );

    const querySnapshot = await getDocs(q);

    const users = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // ส่งข้อมูลผลลัพธ์กลับไปยัง client
    return res.status(200).json({ data: users });
  } catch (error) {
    console.error('Error searching users:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
