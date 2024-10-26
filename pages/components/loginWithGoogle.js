import React from 'react';
import { getAuth, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore'; // เพิ่ม getDoc สำหรับการตรวจสอบข้อมูล
import { db, auth } from '../../lib/db';
import Cookies from 'js-cookie'; // นำเข้า js-cookie สำหรับจัดการ cookies
import { useRouter } from 'next/router'; // ใช้สำหรับการเปลี่ยนเส้นทาง

const LoginWithGoogle = ({ type }) => {
  const router = useRouter();
  console.log(type);
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();

    try {
      // ล็อกอินด้วย Google
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // ดึงข้อมูลจาก Google เช่น displayName, email, uid, photoURL
      const { displayName, email, uid, photoURL } = user;

      // ตั้งค่า username เป็น email
      const username = email;
      const profile_image = photoURL;

      // ตรวจสอบข้อมูลทั้งหมดที่ได้จาก Google โดยใช้ console.log
      console.log('ข้อมูลที่ได้จากการล็อกอินด้วย Google:', user);

      // สร้าง document reference โดยใช้ uid เป็น document ID
      const docRef = doc(db, 'users', uid);

      // ตรวจสอบว่ามีเอกสารผู้ใช้อยู่แล้วใน Firestore หรือไม่
      const docSnapshot = await getDoc(docRef);

      if (!docSnapshot.exists()) {
        // หากเอกสารยังไม่มีข้อมูล (คือเข้าสู่ระบบครั้งแรก) ให้บันทึกข้อมูลผู้ใช้ลงใน Firestore
        await setDoc(docRef, {
          username: username, // ใช้ email เป็น username
          email: email,
          uid: uid, // ใช้ uid เป็น docRef.id
          profile_image: photoURL, // เก็บ URL ของรูปโปรไฟล์ผู้ใช้
          createdAt: new Date(), // เพิ่มวันที่สร้างเอกสาร
        });

        console.log(
          'บันทึกข้อมูลผู้ใช้ใหม่ใน Firestore:',
          displayName,
          email,
          username
        );
      } else {
        console.log('ผู้ใช้มีข้อมูลอยู่แล้วใน Firestore:', docSnapshot.data());
      }

      // จัดเก็บข้อมูลผู้ใช้ลงใน cookies รวมถึง username, profile_image, และ docRef.id
      Cookies.set(
        'user',
        JSON.stringify({
          displayName,
          email,
          uid,
          profile_image,
          username,
          id: docRef.id, // เก็บ docRef.id (ซึ่งในที่นี้คือ uid)
        }),
        {
          expires: 30, // เก็บข้อมูลใน cookies ไว้ 30 วัน
        }
      );

      // เปลี่ยนเส้นทางไปยังหน้าแรกหรือหน้าอื่นๆ หลังจากล็อกอินสำเร็จ
      router.back();

      console.log(
        'เข้าสู่ระบบสำเร็จและบันทึกข้อมูลผู้ใช้:',
        displayName,
        email,
        profile_image,
        username,
        docRef.id // แสดงค่า docRef.id ที่เก็บได้
      );
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการล็อกอิน:', error);
    }
  };

  return (
    <button
      onClick={handleLogin}
      className="flex items-center justify-center border-2 border-black bg-transparent  text-lg rounded-md hover:bg-gray-200 w-full mb-4"
    >
      <img
        className="w-10 h-10"
        src="https://cdn1.iconfinder.com/data/icons/google-s-logo/150/Google_Icons-09-512.png"
      />
      {type} with Google
    </button>
  );
};

export default LoginWithGoogle;
