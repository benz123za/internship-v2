import React, { useState } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
const EditProfile = ({ isOpen, onClose, user, onSave }) => {
  const [username, setUsername] = useState(user?.username || '');
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [password, setPassword] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null); // เก็บ URL สำหรับ preview รูปภาพที่อัปโหลด
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const router = useRouter();
  if (!isOpen) return null;

  // ฟังก์ชันเพื่อจัดการการเปลี่ยนรูปภาพและแสดง preview
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setImage(selectedFile);
      const previewUrl = URL.createObjectURL(selectedFile); // สร้าง URL ของรูปที่เลือกเพื่อ preview
      setImagePreview(previewUrl);
    }
  };

  // ฟังก์ชันสำหรับจัดการการลากไฟล์เข้าไปในพื้นที่อัปโหลด
  const handleDragOver = (e) => {
    e.preventDefault(); // ป้องกันการกระทำเริ่มต้นของเบราว์เซอร์
  };

  // ฟังก์ชันสำหรับการปล่อยไฟล์ในพื้นที่อัปโหลด
  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setImage(droppedFile);
      const previewUrl = URL.createObjectURL(droppedFile);
      setImagePreview(previewUrl);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);

    try {
      // สร้างข้อมูลแบบฟอร์มเพื่อส่ง
      const formData = new FormData();
      formData.append('id', user?.id);
      formData.append('username', username);
      formData.append('nickname', nickname);
      formData.append('password', password);
      if (image) {
        formData.append('image', image); // เพิ่มไฟล์รูปภาพลงในแบบฟอร์ม
      }

      // เรียกใช้งาน API เพื่ออัปเดตโปรไฟล์
      const response = await fetch('/api/editProfile', {
        method: 'POST',
        body: formData, // ส่งข้อมูลแบบฟอร์ม
      });

      if (!response.ok) {
        throw new Error('ไม่สามารถอัปเดตโปรไฟล์ได้');
      }

      const result = await response.json(); // รับข้อมูลที่อัปเดตกลับจาก API
      setMessage('อัปเดตโปรไฟล์เรียบร้อยแล้ว!');

      // อัปเดต cookie ด้วยข้อมูลใหม่
      const updatedUser = {
        ...user,
        username: username, // อัปเดต username ที่แก้ไขใหม่
        nickname: nickname, // อัปเดต nickname ด้วย
        // คุณสามารถเพิ่มฟิลด์อื่นๆ ที่ต้องการเก็บใน cookie ได้ที่นี่
      };

      Cookies.set('user', JSON.stringify(updatedUser)); // อัปเดต cookie

      onClose(); // ปิด modal หลังจากบันทึกเสร็จ

      if (typeof onSave === 'function') {
        onSave(username); // ส่ง username ที่แก้ไขกลับไปยัง onSave
      }
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์:', error);
      setMessage('เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white w-full max-w-md p-6 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-black">แก้ไขโปรไฟล์</h2>
          <button onClick={onClose} className="text-black">
            ✕
          </button>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-black">
            รูปโปรไฟล์
          </label>
          <div className="w-full p-4 ">
            <div
              className="flex items-center justify-center w-full"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <label
                htmlFor="dropzone-file"
                className="flex flex-col items-center justify-center min-w-full h-40 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Uploaded"
                    className="object-cover h-32 w-32 rounded-full"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg
                      className="w-8 h-8 mb-4 text-gray-500"
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 20 16"
                    >
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                      />
                    </svg>
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> or
                      drag and drop
                    </p>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, GIF (MAX. 800x400px)
                    </p>
                  </div>
                )}
                <input
                  id="dropzone-file"
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-black">
            ชื่อผู้ใช้
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md text-black"
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-black">
            ชื่อเล่น
          </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md text-black"
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1 text-black">
            รหัสผ่าน
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md text-black"
          />
        </div>
        {message && (
          <p className="text-center text-sm text-red-500 mb-4">{message}</p>
        )}
        <div className="flex justify-end space-x-4 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-md text-black"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-purple-600 text-white rounded-md"
            disabled={loading}
          >
            {loading ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
