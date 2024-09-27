import React, { useState } from 'react';

const EditProfile = ({ isOpen, onClose, user }) => {
  const [username, setUsername] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  if (!isOpen) return null;

  // ฟังก์ชันเพื่อจัดการการเปลี่ยนรูปภาพ
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file)); // แสดงตัวอย่างรูปภาพ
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

      setMessage('อัปเดตโปรไฟล์เรียบร้อยแล้ว!');
      onClose();
    } catch (error) {
      console.error('เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์:', error);
      setMessage('เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white w-1/3 p-6 rounded-lg shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-black">แก้ไขโปรไฟล์</h2>
          <button onClick={onClose} className="text-black">
            ✕
          </button>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">รูปโปรไฟล์</label>
          <div className="flex items-center">
            <div className="w-16 h-16 rounded-full bg-gray-300 flex justify-center items-center overflow-hidden">
              {/* แสดงตัวอย่างรูปภาพ */}
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl">👤</span>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="ml-4"
            />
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
