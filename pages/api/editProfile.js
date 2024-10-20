import { NextApiRequest, NextApiResponse } from 'next';
import multer from 'multer';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'; // Import Firebase Storage methods
import { storage, db } from '../../lib/db'; // Firebase storage and Firestore instance
import { doc, updateDoc } from 'firebase/firestore'; // Firestore methods
import bcrypt from 'bcrypt';

export const config = {
  api: {
    bodyParser: false,
  },
};

// Multer setup for memory storage (since we'll upload to Firebase Storage, not local file system)
const upload = multer({ storage: multer.memoryStorage() });

// Helper function to handle uploads
const uploadMiddleware = upload.single('image');

const handler = async (req, res) => {
  if (req.method === 'POST') {
    uploadMiddleware(req, res, async (err) => {
      if (err) {
        return res.status(500).json({ error: 'Error uploading image' });
      }

      const { id, username, password, nickname } = req.body;
      let uploadedFile = req.file; // The uploaded file object

      // Check if user ID is provided
      if (!id) {
        return res.status(400).json({ error: 'ต้องระบุ ID ของผู้ใช้.' });
      }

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

        res.status(200).json({ message: 'อัปเดตข้อมูลผู้ใช้เรียบร้อยแล้ว.' });
      } catch (error) {
        console.error('Error updating profile:', error);
        res
          .status(500)
          .json({ error: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูลผู้ใช้.' });
      }
    });
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
};

export default handler;
