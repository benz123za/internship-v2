// pages/api/register.js
import pool from '../../lib/db';
import bcrypt from 'bcrypt';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { username, email, password } = req.body;

    // ตรวจสอบข้อมูลที่จำเป็น
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    try {
      // เข้ารหัส (hash) รหัสผ่านก่อนบันทึกลงฐานข้อมูล
      const hashedPassword = await bcrypt.hash(password, 10);

      // บันทึกข้อมูลลงในตาราง users
      const [result] = await pool.query(
        'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
        [username, email, hashedPassword]
      );

      // ส่งสถานะ 201 พร้อมกับ ID ของผู้ใช้ที่ถูกสร้างใหม่
      res
        .status(201)
        .json({
          id: result.insertId,
          message: 'User registered successfully.',
        });
    } catch (error) {
      // ตรวจสอบข้อผิดพลาด เช่น อีเมลซ้ำ
      if (error.code === 'ER_DUP_ENTRY') {
        res.status(409).json({ error: 'Email already exists.' });
      } else {
        res.status(500).json({ error: 'Failed to register user.' });
      }
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
