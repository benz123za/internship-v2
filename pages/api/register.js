import { db } from '../../lib/db';
import bcrypt from 'bcryptjs';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore'; // Firebase Firestore methods

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const { username, email, password } = req.body;

  // ตรวจสอบข้อมูลที่จำเป็น
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  // ตรวจสอบความยาวรหัสผ่าน
  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 6 characters long.' });
  }

  try {
    // ตรวจสอบว่ามีผู้ใช้งานที่มีอีเมลซ้ำหรือไม่
    const emailExists = await checkIfEmailExists(email);
    if (emailExists) {
      return res.status(409).json({ error: 'Email already exists.' });
    }

    // ตรวจสอบว่ามีผู้ใช้งานที่มี username ซ้ำหรือไม่
    const usernameExists = await checkIfUsernameExists(username);
    if (usernameExists) {
      return res.status(409).json({ error: 'Username already exists.' });
    }

    // เข้ารหัส (hash) รหัสผ่านก่อนบันทึกลงฐานข้อมูล
    const hashedPassword = await bcrypt.hash(password, 12); // ใช้ค่า salt 12 เพื่อความปลอดภัยมากขึ้น

    // บันทึกข้อมูลลงใน Firestore
    const docRef = await addDoc(collection(db, 'users'), {
      username,
      email,
      password: hashedPassword,
    });

    // ส่งสถานะ 201 พร้อมกับ ID ของผู้ใช้ที่ถูกสร้างใหม่
    return res.status(201).json({
      id: docRef.id,
      message: 'User registered successfully.',
    });
  } catch (error) {
    console.error('Error registering user:', error);
    return res.status(500).json({ error: 'Failed to register user.' });
  }
}

// ฟังก์ชันสำหรับตรวจสอบว่าอีเมลซ้ำหรือไม่
const checkIfEmailExists = async (email) => {
  try {
    const q = query(collection(db, 'users'), where('email', '==', email));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty; // คืนค่า true ถ้าอีเมลมีอยู่ในฐานข้อมูลแล้ว
  } catch (error) {
    console.error('Error checking email:', error);
    throw new Error('Error checking email');
  }
};

// ฟังก์ชันสำหรับตรวจสอบว่า username ซ้ำหรือไม่
const checkIfUsernameExists = async (username) => {
  try {
    const q = query(collection(db, 'users'), where('username', '==', username));
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty; // คืนค่า true ถ้า username มีอยู่ในฐานข้อมูลแล้ว
  } catch (error) {
    console.error('Error checking username:', error);
    throw new Error('Error checking username');
  }
};
