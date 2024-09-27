import { NextApiRequest, NextApiResponse } from 'next';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import pool from '../../lib/db';
import bcrypt from 'bcrypt';

export const config = {
  api: {
    bodyParser: false,
  },
};

// Set up multer for file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dateFolder = new Date().toISOString().split('T')[0];
    const uploadPath = path.join('./public/uploads', dateFolder);

    // Create folder if it doesn't exist
    fs.mkdirSync(uploadPath, { recursive: true });

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
    );
  },
});

const upload = multer({ storage });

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
        // Hash the password if provided
        let hashedPassword;
        if (password) {
          hashedPassword = await bcrypt.hash(password, 10);
        }

        // Construct the SQL query
        let query = 'UPDATE users SET ';
        const queryParams = [];

        if (username) {
          query += 'username = ?, ';
          queryParams.push(username);
        }
        if (nickname) {
          query += 'nickname = ?, ';
          queryParams.push(nickname);
        }
        if (hashedPassword) {
          query += 'password = ?, ';
          queryParams.push(hashedPassword);
        }
        if (uploadedFile) {
          // If an image was uploaded, include the file path in the query
          const dateFolder = new Date().toISOString().split('T')[0];
          const filePath = path.join(
            'uploads',
            dateFolder,
            uploadedFile.filename
          );
          query += 'profile_image = ?, ';
          queryParams.push(filePath);
        }

        // Remove the last comma and space, then add the WHERE clause
        query = query.slice(0, -2) + ' WHERE id = ?';
        queryParams.push(id);

        // Update the database
        const [result] = await pool.query(query, queryParams);

        // Check if the user was updated
        if (result.affectedRows === 0) {
          return res.status(404).json({ error: 'ไม่พบผู้ใช้.' });
        }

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
