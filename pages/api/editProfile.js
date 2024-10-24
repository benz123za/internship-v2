import { NextApiRequest, NextApiResponse } from 'next';
import multer from 'multer';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; // Import Firebase Storage methods
import { storage, db } from '../../lib/db'; // Firebase storage and Firestore instance
import {
  doc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
} from 'firebase/firestore'; // Firestore methods
import bcrypt from 'bcryptjs';
import { promisify } from 'util'; // ใช้ promisify

export const config = {
  api: {
    bodyParser: false,
  },
};

// Multer setup for memory storage (since we'll upload to Firebase Storage, not local file system)
const upload = multer({ storage: multer.memoryStorage() });

// Convert Multer to use promises
const uploadMiddleware = promisify(upload.single('image'));

const handler = async (req, res) => {
  if (req.method === 'POST') {
    try {
      // รอ Multer อัปโหลดไฟล์เสร็จ
      await uploadMiddleware(req, res);

      const { id, oldUsername, username, password, nickname } = req.body;
      let uploadedFile = req.file; // The uploaded file object

      // ตรวจสอบว่ามีการระบุ ID ของผู้ใช้หรือไม่
      if (!id) {
        return res.status(400).json({ error: 'ต้องระบุ ID ของผู้ใช้.' });
      }
      console.log('Old username:', oldUsername);
      console.log('New username:', username);
      try {
        // Prepare Firestore document reference
        const userRef = doc(db, 'users', id);

        // Hash the password if provided
        let hashedPassword;
        if (password) {
          hashedPassword = await bcrypt.hash(password, 10);
        }

        // Construct the update data object
        const updateData = {};

        if (username) {
          updateData.username = username;
        }
        if (nickname) {
          updateData.nickname = nickname;
        }
        if (hashedPassword) {
          updateData.password = hashedPassword;
        }

        // If an image was uploaded, upload it to Firebase Storage
        if (uploadedFile) {
          const storageRef = ref(
            storage,
            `uploads/${Date.now()}-${uploadedFile.originalname}`
          );

          // Upload the file to Firebase Storage
          const snapshot = await uploadBytes(storageRef, uploadedFile.buffer);

          // Get the download URL
          const downloadURL = await getDownloadURL(snapshot.ref);

          // Add the URL to the updateData object
          updateData.profile_image = downloadURL;
        }

        // Update the document in Firestore
        await updateDoc(userRef, updateData);

        // อัปเดต username ใน collection 'posts' ที่มี author ตรงกับ oldUsername
        const postsCollection = collection(db, 'posts');
        const postsQuery = query(
          postsCollection,
          where('author', '==', oldUsername) // ค้นหาจาก oldUsername
        );
        const postsSnapshot = await getDocs(postsQuery);

        // ใช้ Promise.all เพื่ออัปเดต post ทั้งหมดพร้อมกัน
        await Promise.all(
          postsSnapshot.docs.map(async (docSnapshot) => {
            const postRef = doc(db, 'posts', docSnapshot.id);
            await updateDoc(postRef, {
              author: username, // เปลี่ยนเป็น username ใหม่
            });
          })
        );

        // อัปเดต username ใน collection 'comments' ที่มี username ตรงกับ oldUsername
        const commentsCollection = collection(db, 'comments');
        const commentsQuery = query(
          commentsCollection,
          where('username', '==', oldUsername) // ค้นหาจาก oldUsername
        );
        const commentsSnapshot = await getDocs(commentsQuery);

        // ใช้ Promise.all เพื่ออัปเดต comments ทั้งหมดพร้อมกัน
        await Promise.all(
          commentsSnapshot.docs.map(async (docSnapshot) => {
            const commentRef = doc(db, 'comments', docSnapshot.id);
            await updateDoc(commentRef, {
              username: username, // เปลี่ยนเป็น username ใหม่
            });
          })
        );

        res.status(200).json({ message: 'อัปเดตข้อมูลผู้ใช้เรียบร้อยแล้ว.' });
      } catch (error) {
        console.error('Error updating profile:', error);
        res
          .status(500)
          .json({ error: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูลผู้ใช้.' });
      }
    } catch (error) {
      console.error('Error during upload:', error);
      res.status(500).json({ error: 'Error uploading image' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
};

export default handler;
