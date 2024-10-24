import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import Cookies from 'js-cookie';

const Post = () => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [username, setUsername] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [user, setUser] = useState(null);
  const router = useRouter();
  console.log(user);
  useEffect(() => {
    const cookieUser = Cookies.get('user');
    if (cookieUser) {
      const parsedUser = JSON.parse(cookieUser); // ดึงข้อมูลจากคุกกี้
      setUser(parsedUser); // ตั้งค่า user state
      setUsername(parsedUser.username); // ตั้งค่า username หลังจากตั้งค่า user แล้ว
    }
  }, []); // ใส่ dependency array เป็น [] เพื่อให้ทำงานแค่ครั้งแรกเมื่อคอมโพเนนต์ mount

  console.log(username);
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    if (selectedFile) {
      const previewUrl = URL.createObjectURL(selectedFile);
      setUploadedImageUrl(previewUrl);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const selectedFile = e.dataTransfer.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const previewUrl = URL.createObjectURL(selectedFile);
      setUploadedImageUrl(previewUrl);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleTagInput = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (tagInput.trim() && !tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
        setTagInput('');
      }
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!file) {
      setErrorMessage('กรุณาเลือกไฟล์ก่อนโพสต์');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    try {
      const uploadResponse = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (uploadResponse.ok) {
        const responseData = await uploadResponse.json();
        const imageUrl = responseData.filePath;

        console.log('Image uploaded successfully:', imageUrl);
        setUploadedImageUrl(imageUrl);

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
          console.log('Post created successfully:', postData);
          router.push('/home');
        } else {
          console.error('Error posting data');
          setErrorMessage('เกิดข้อผิดพลาดในการโพสต์ข้อมูล');
        }
      } else {
        console.error('Error uploading image');
        setErrorMessage('เกิดข้อผิดพลาดในการอัปโหลดภาพ');
      }
    } catch (error) {
      console.error('Error during submission:', error);
      setErrorMessage('เกิดข้อผิดพลาดในการอัปโหลดภาพ');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center">
      {/* Header */}
      <div className="bg-black text-white flex justify-between items-center p-4 w-full">
        <button
          onClick={() => router.push('./home')}
          className="mx-5 text-5xl font-bold"
          style={{ fontFamily: "'Indie Flower', cursive" }}
        >
          ARTBANBAN
        </button>
        {user?.username ? (
          <div className="mx-">
            <ProfileToggle />
          </div>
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

      {/* Main Form */}
      <div className="flex flex-col md:flex-row items-start p-10 w-full max-w-5xl">
        {/* Left: File Upload */}
        <div className="w-full md:w-1/2 p-4">
          <div
            className="flex items-center justify-center w-full border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <label
              htmlFor="dropzone-file"
              className="flex flex-col items-center justify-center w-full h-96"
            >
              {uploadedImageUrl ? (
                <div className="flex flex-col items-center justify-center w-full h-full">
                  <img
                    src={uploadedImageUrl}
                    alt="Uploaded"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <svg
                    className="w-12 h-12 mb-4 text-gray-500 dark:text-gray-400"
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
                    <span className="font-semibold">เลือกไฟล์</span>
                    หรือลากแล้ววางที่นี่
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    เราขอแนะนำให้ใช้ไฟล์คุณภาพสูงประเภท .jpg ที่มีขนาดไม่เกิน
                    20MB หรือ .mp4 ที่มีขนาดไม่เกิน 200MB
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

        {/* Right: Form Fields */}
        <div className="w-full md:w-1/2 p-4">
          <form onSubmit={handleSubmit}>
            <div>
              <label>ชื่อผลงาน</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-2 mt-2 border border-gray-300 rounded"
                placeholder="ใส่ชื่อ"
              />
            </div>
            <div className="mt-4">
              <label>คำอธิบาย</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2 mt-2 border border-gray-300 rounded"
                placeholder="เพิ่มคำอธิบายโดยละเอียด"
              />
            </div>
            <div className="mt-4">
              <label>แท็คผลงาน (กด Enter เพื่อเพิ่มแท็ก)</label>
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagInput}
                className="w-full p-2 mt-2 border border-gray-300 rounded"
                placeholder="ค้นหาแท็ก"
              />
              <div className="mt-2">
                {tags.map((tag, index) => (
                  <span
                    key={index}
                    className="bg-gray-200 text-gray-700 px-2 py-1 rounded-full mr-2 mb-2 inline-flex items-center"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 text-red-500"
                    >
                      ✕
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {errorMessage && (
              <div className="text-red-500 mt-4">{errorMessage}</div>
            )}

            <button
              type="submit"
              className="mt-6 p-2 bg-black text-white w-full rounded"
            >
              เผยแพร่
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Post;
