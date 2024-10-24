import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import {
  getUserFromCookies,
  handleFileSelection,
  handleDrop,
  handleTagInput,
  removeTag,
  handleSubmit,
} from '../utils/postUtil'; // Adjust the path if necessary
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

  useEffect(() => {
    const parsedUser = getUserFromCookies(); // Use the extracted function to get the user
    if (parsedUser) {
      setUser(parsedUser);
      setUsername(parsedUser.username);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center bg-[url('/image/paper_texture.jpg')] bg-cover bg-no-repeat">
      {/* Header */}
      <div className="bg-black text-white flex justify-between items-center p-4 w-full sticky top-0 z-10">
        <button
          onClick={() => router.push('./home')}
          className="mx-5 text-5xl font-bold"
          style={{ fontFamily: "'Indie Flower', cursive" }}
        >
          ARTBANBAN
        </button>
        {user?.username ? (
          <div className="mx-">
            <ProfileToggle email={user?.email} />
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
      <div className="flex flex-col md:flex-row items-start p-10 w-full max-w-5xl ">
        {/* Left: File Upload */}
        <div className="w-full md:w-1/2 p-4">
          <div
            className="flex items-center justify-center w-full border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, setFile, setUploadedImageUrl)} // Use extracted handleDrop
          >
            <label
              htmlFor="dropzone-file"
              className="flex flex-col items-center justify-center w-full"
            >
              {uploadedImageUrl ? (
                <div className="flex flex-col items-center justify-center w-full h-auto">
                  <img
                    src={uploadedImageUrl}
                    alt="Uploaded"
                    className="h-auto w-full object-cover rounded-lg"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6 h-96">
                  <svg
                    className="w-12 h-12 mb-4 text-gray-500"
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
                    <span className="font-semibold">เลือกไฟล์</span>
                    หรือลากแล้ววางที่นี่
                  </p>
                  <p className="text-xs text-gray-500 text-center">
                    เราขอแนะนำให้ใช้ไฟล์คุณภาพสูงประเภท .jpg ที่มีขนาดไม่เกิน
                    20MB หรือ .mp4 ที่มีขนาดไม่เกิน 200MB
                  </p>
                </div>
              )}
              <input
                id="dropzone-file"
                type="file"
                className="hidden"
                onChange={(e) =>
                  handleFileSelection(e, setFile, setUploadedImageUrl)
                } // Use extracted handleFileSelection
              />
            </label>
          </div>
        </div>

        {/* Right: Form Fields */}
        <div className="w-full md:w-1/2 p-4">
          <form
            onSubmit={(e) =>
              handleSubmit(
                e,
                file,
                title,
                description,
                user?.id ? user.email : username, // ถ้า user.id มีค่า ให้ใช้ user.email แทน username
                tags,
                router,
                setErrorMessage
              )
            }
          >
            {/* Use extracted handleSubmit */}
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
                onKeyDown={(e) =>
                  handleTagInput(e, tagInput, tags, setTags, setTagInput)
                } // Use extracted handleTagInput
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
                      onClick={() => removeTag(tag, tags, setTags)} // Use extracted removeTag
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

      {/* GIF ตรงขวาล่าง */}
      <img
        src="/image/cat1.webp"
        alt="Profile GIF"
        className=" object-cover fixed bottom-1 right-5 "
      />
    </div>
  );
};

export default Post;
