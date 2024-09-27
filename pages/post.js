import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import Cookies from 'js-cookie';

const Post = () => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [username, setUsername] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [user, setUser] = useState(null);
  const router = useRouter();
  useEffect(() => {
    // ดึงข้อมูลผู้ใช้จาก localStorage เมื่อคอมโพเนนต์ถูกสร้างขึ้น
    const cookieUser = Cookies.get('user');
    if (cookieUser) {
      setUser(JSON.parse(cookieUser)); // ตั้งค่าผู้ใช้ถ้ามีข้อมูลใน localStorage
      console.log(cookieUser)
    }
  }, []);
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    // สร้าง URL ชั่วคราวสำหรับแสดงตัวอย่าง
    if (selectedFile) {
      const previewUrl = URL.createObjectURL(selectedFile);
      setUploadedImageUrl(previewUrl); // ใช้เพื่อแสดงตัวอย่าง
    }
  };
 
  const handleDrop = (e) => {
    e.preventDefault(); // ป้องกันการรีเฟรชหน้า
    const selectedFile = e.dataTransfer.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const previewUrl = URL.createObjectURL(selectedFile);
      setUploadedImageUrl(previewUrl); // ใช้เพื่อแสดงตัวอย่าง
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // ป้องกันการรีเฟรชหน้า
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!file) {
      setErrorMessage('กรุณาเลือกไฟล์ก่อนโพสต์');
      return;
    }

    const formData = new FormData();
    formData.append('image', file); // อัปโหลดไฟล์
    formData.append('title', title);
    formData.append('description', description);
    formData.append('tags', tags);
    formData.append('username', username);

    try {
      // อัปโหลดไฟล์ไปที่ API /api/upload
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (uploadResponse.ok) {
        const responseData = await uploadResponse.json();
        const imageUrl = responseData.filePath; // รับ URL ของรูปภาพจากการอัปโหลด
        console.log('Image uploaded successfully:', imageUrl);
        setUploadedImageUrl(imageUrl); // เก็บ URL ของภาพที่อัปโหลด

        // ส่งข้อมูลโพสต์ไปที่ API /api/post
        const postResponse = await fetch('/api/post', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title,
            content: description,
            author: username,
            category: 'Art',
            tags,
            views: 0,
            status: 'published',
            image_url: imageUrl,
          }),
        });

        if (postResponse.ok) {
          const postData = await postResponse.json();
          console.log('Post Success:', postData);
          router.push('./home')
        } else {
          console.error('Error posting data');
          setErrorMessage('เกิดข้อผิดพลาดในการโพสต์ข้อมูล');
        }
      } else {
        console.error('Error uploading image');
        setErrorMessage('เกิดข้อผิดพลาดในการอัปโหลดภาพ');
      }
    } catch (error) {
      console.error('Error uploading image', error);
      setErrorMessage('เกิดข้อผิดพลาดในการอัปโหลดภาพ');
    }
  };

  return (
    <div className="h-dvh">
      <div className="bg-black text-white flex justify-between items-center p-4">
        <button
          onClick={() => router.push('./')}
          className="mx-5 text-5xl font-bold"
          style={{ fontFamily: "'Indie Flower', cursive" }}
        >
          ARTBANBAN
        </button>
        {user?.username ? (
          <div className="mx-">
            <ProfileToggle />
          </div> // แสดง div เปล่า ถ้าไม่มีค่า user.username
        ) : (
          <div className="flex gap-3 mx-4">
            <div>
              <Button onClick={() => router.push('./login')}>Login</Button>
            </div>
            <div>
              <Button onClick={() => router.push('./register')}>
                Register
              </Button>
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center p-4 mt-20">
        {/* Left Side: File Upload */}
        <div className="w-1/2 p-4 ">
          <div
            className="flex items-center justify-center w-full"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <label
              htmlFor="dropzone-file"
              className="flex flex-col items-center justify-center min-w-full max-w-96 min-h-96 w-auto h-auto border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50  hover:bg-gray-100"
            >
              {uploadedImageUrl ? (
                <div className="flex flex-col items-center justify-center w-full h-full">
                  <img
                    src={uploadedImageUrl}
                    alt="Uploaded"
                    className="h-1/2 w-1/2 object-cover p-4"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <svg
                    className="w-8 h-8 mb-4 text-gray-500 dark:text-gray-400"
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
                  <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-semibold">Click to upload</span> or
                    drag and drop
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    SVG, PNG, JPG or GIF (MAX. 800x400px)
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

        {/* Right Side: Form */}
        <div className="w-1/2 p-4">
          <form onSubmit={handleSubmit}>
            <div>
              <label>ชื่อผลงาน</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2 mt-2"
              />
            </div>
            <div>
              <label>คำอธิบายผลงาน</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2 mt-2"
              />
            </div>
            <div>
              <label>แท็คผลงาน</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full p-2 mt-2"
              />
            </div>
            <div>
              <label>ชื่อผู้ใช้</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full p-2 mt-2"
              />
            </div>
            {errorMessage && (
              <div className="text-red-500 mt-2">{errorMessage}</div>
            )}
            <button type="submit" className="mt-4 p-2 bg-black text-white">
              โพสต์ผลงาน
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Post;
