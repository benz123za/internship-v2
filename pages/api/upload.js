import { NextApiRequest, NextApiResponse } from 'next';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

export const config = {
  api: {
    bodyParser: false,
  },
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dateFolder = new Date().toISOString().split('T')[0]; // ใช้วันที่เป็นชื่อโฟลเดอร์
    const uploadPath = path.join('./public/uploads', dateFolder);

    // สร้างโฟลเดอร์ถ้ายังไม่มี
    fs.mkdirSync(uploadPath, { recursive: true });

    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(
      null,
      `${file.fieldname}-${Date.now()}${file.originalname.substring(
        file.originalname.lastIndexOf('.')
      )}`
    );
  },
});

const upload = multer({ storage });

const uploadApi = (req, res) => {
  return new Promise((resolve, reject) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return reject(err);
      }
      resolve();
    });
  })
    .then(() => {
      const uploadedFile = req.file;

      if (!uploadedFile) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      // สมมติว่าไฟล์ที่อัปโหลดถูกบันทึกในโฟลเดอร์ public/uploads
      const dateFolder = new Date().toISOString().split('T')[0];
      const fileName = uploadedFile.filename;
      const filePath = path.join('uploads', dateFolder, fileName);

      res
        .status(200)
        .json({ message: 'Image uploaded successfully', filePath });
    })
    .catch((error) => {
      console.log(error);
      res.status(500).json({ error: 'Error uploading image' });
    });
};

export default uploadApi;
