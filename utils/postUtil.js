import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore';
import { db } from '../lib/db';
import Cookies from 'js-cookie';
export const handleSubmit = async (
  event,
  file,
  title,
  description,
  username, // ในที่นี้อาจจะเป็น email
  tags,
  router,
  setErrorMessage
) => {
  console.log(username);
  event.preventDefault();
  setErrorMessage('');

  // ตรวจสอบว่าไฟล์ถูกเลือกหรือไม่
  if (!file) {
    setErrorMessage('กรุณาเลือกไฟล์ก่อนโพสต์');
    return;
  }

  let finalUsername = username;

  // ตรวจสอบว่า username เป็น email หรือไม่
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailRegex.test(username)) {
    try {
      // ค้นหาผู้ใช้ใน Firestore ที่มี email ตรงกัน
      const q = query(collection(db, 'users'), where('email', '==', username));
      const querySnapshot = await getDocs(q);

      // ถ้ามีผลลัพธ์ เราจะดึง username จาก Firestore
      if (!querySnapshot.empty) {
        querySnapshot.forEach((doc) => {
          finalUsername = doc.data().username; // ดึง username จาก Firestore
        });
      } else {
        setErrorMessage('ไม่พบผู้ใช้ที่มีอีเมลนี้');
        return;
      }
    } catch (error) {
      setErrorMessage('เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้');
      return;
    }
  }

  const formData = new FormData();
  formData.append('image', file);

  try {
    // อัปโหลดไฟล์
    const uploadResponse = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (uploadResponse.ok) {
      const responseData = await uploadResponse.json();
      const imageUrl = responseData.filePath;

      // โพสต์ข้อมูลไปที่ API
      const postResponse = await fetch('/api/post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          content: description,
          author: finalUsername, // ใช้ username ที่ได้จาก Firestore
          category: 'Art',
          tags,
          views: 0,
          status: 'published',
          image_url: imageUrl,
        }),
      });

      if (postResponse.ok) {
        router.push('/home');
      } else {
        setErrorMessage('เกิดข้อผิดพลาดในการโพสต์ข้อมูล');
      }
    } else {
      setErrorMessage('เกิดข้อผิดพลาดในการอัปโหลดภาพ');
    }
  } catch (error) {
    setErrorMessage('เกิดข้อผิดพลาดในการอัปโหลดภาพ');
  }
};

export const getUserFromCookies = () => {
  const cookieUser = Cookies.get('user');
  return cookieUser ? JSON.parse(cookieUser) : null;
};

export const handleFileSelection = (e, setFile, setUploadedImageUrl) => {
  const selectedFile = e.target.files[0];
  setFile(selectedFile);
  if (selectedFile) {
    const previewUrl = URL.createObjectURL(selectedFile);
    setUploadedImageUrl(previewUrl);
  }
};
export const handleTagInput = (e, tagInput, tags, setTags, setTagInput) => {
  if (e.key === 'Enter' && tagInput.trim()) {
    e.preventDefault();
    if (!tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]); // เพิ่มแท็กใหม่
      setTagInput(''); // เคลียร์ช่องใส่แท็กหลังจากเพิ่มแท็กแล้ว
    }
  }
};

// ฟังก์ชันสำหรับลบแท็ก
export const removeTag = (tag, tags, setTags) => {
  const filteredTags = tags.filter((t) => t !== tag); // กรองแท็กที่ต้องการลบออก
  setTags(filteredTags); // อัปเดตแท็กใหม่หลังจากลบ
};
export const handleDrop = (e, setFile, setUploadedImageUrl) => {
  e.preventDefault();
  const droppedFile = e.dataTransfer.files[0]; // ดึงไฟล์ที่ถูก drop
  if (droppedFile) {
    setFile(droppedFile);

    // สำหรับการแสดงภาพที่อัปโหลด (ถ้าเป็นไฟล์รูปภาพ)
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImageUrl(reader.result); // ตั้งค่า URL ของภาพที่อัปโหลด
    };
    reader.readAsDataURL(droppedFile);
  }
};
