// pages/api/fetchData.js
import pool from '../../lib/db';

export default async function handler(req, res) {
  // ตรวจสอบว่า method เป็น POST หรือไม่
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    // ดึงข้อมูลจากตาราง 'post'
    const [rows] = await pool.query('SELECT * FROM posts');

    // ส่งข้อมูลกลับไปยัง client
    return res.status(200).json({
      ok: true,
      message: 'ดึงข้อมูลสำเร็จ',
      data: rows, // ส่งข้อมูลที่ดึงมาได้กลับไป
    });
  } catch (error) {
    // จัดการข้อผิดพลาด
    console.error('Error fetching data:', error);
    return res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูล' });
  }
}
