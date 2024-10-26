import { NextApiRequest, NextApiResponse } from 'next';
import multer from 'multer';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; // Firebase Storage methods
import { storage, db } from '../../lib/db'; // Firebase storage and Firestore
import { collection, addDoc } from 'firebase/firestore'; // Firestore methods

export const config = {
  api: {
    bodyParser: false,
  },
};

// กำหนด multer ให้จัดการไฟล์ในหน่วยความจำแทนการเก็บในโฟลเดอร์
const upload = multer({
  storage: multer.memoryStorage(),
});

const uploadApi = async (req, res) => {
  return new Promise((resolve, reject) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return reject(err);
      }
      resolve();
    });
  })
    .then(async () => {
      const uploadedFile = req.file;

      if (!uploadedFile) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      console.log('Uploaded file:', uploadedFile); // Log ชื่อไฟล์ที่อัปโหลด

      // กำหนด path ของไฟล์ใน Firebase Storage
      const storageRef = ref(
        storage,
        `uploads/${Date.now()}-${uploadedFile.originalname}`
      );

      console.log('Storage reference created:', storageRef.fullPath); // Log path ของไฟล์ใน Storage

      // อัปโหลดไฟล์ไปยัง Firebase Storage
      const snapshot = await uploadBytes(storageRef, uploadedFile.buffer);
      console.log('File uploaded successfully:', snapshot); // Log เมื่อไฟล์ถูกอัปโหลด

      const downloadURL = await getDownloadURL(snapshot.ref);
      console.log('Download URL:', downloadURL); // Log URL ของไฟล์ที่ได้จาก Firebase Storage

      // เก็บ URL ของรูปภาพใน Firestore
      const postData = {
        image_url: downloadURL, // ลิงก์รูปภาพที่ได้จากการอัปโหลด
        created_at: new Date(),
        // สามารถเพิ่มข้อมูลอื่นๆ เช่น title, description ได้ที่นี่
      };

      // บันทึกลงในคอลเลกชัน 'posts' ใน Firestore
      const docRef = await addDoc(collection(db, 'posts'), postData);

      console.log('Document written with ID: ', docRef.id); // Log ID ของเอกสารที่ถูกสร้างใน Firestore

      // ส่ง URL ของไฟล์ที่อัปโหลดกลับไปให้ผู้ใช้
      res.status(200).json({
        message: 'Image uploaded and saved to Firestore successfully',
        filePath: downloadURL,
        postId: docRef.id, // ID ของเอกสารที่ถูกสร้างใน Firestore
      });
    })
    .catch((error) => {
      console.error('Error uploading image:', error); // Log ข้อผิดพลาด
      res.status(500).json({ error: 'Error uploading image' });
    });
};

export default uploadApi;
