import React, { useState, useEffect, useRef } from 'react';
import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import EditProfile from './editProfile';
import { fetchUserProfile } from '../../utils/api'; // Import fetchUserProfile
import { FaUser } from 'react-icons/fa';
import { FaBookmark } from 'react-icons/fa6';
import { IoLogOutSharp } from 'react-icons/io5';

const ProfileToggle = ({ email }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false); // State to control EditProfile visibility
  const [user, setUser] = useState(null);
  const navRef = useRef(null);
  const router = useRouter();
  console.log(email);
  // ฟังก์ชันเพื่อสลับการแสดง nav เมื่อคลิกปุ่ม
  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  // ฟังก์ชันสำหรับแสดงโปรไฟล์ผู้ใช้
  const handleMyProfile = () => {
    router.push({
      pathname: '../author',
      query: { author: user?.username }, // ส่ง author ผ่าน query
    });
  };

  // ดึงข้อมูลโปรไฟล์ของผู้ใช้
  useEffect(() => {
    const fetchProfile = async () => {
      // หากมี email ใน props จะใช้ email แทน username
      if (email) {
        // ใช้ email เพื่อดึงข้อมูลโปรไฟล์จากเซิร์ฟเวอร์
        const userProfile = await fetchUserProfile(email, 'email'); // ส่ง email และบอกว่าใช้ email
        setUser(userProfile); // ตั้งค่าข้อมูลโปรไฟล์ที่ได้จาก fetchUserProfile
      } else {
        const cookieUser = Cookies.get('user');
        if (cookieUser) {
          const parsedUser = JSON.parse(cookieUser);
          // ใช้ username เพื่อดึงข้อมูลโปรไฟล์จากเซิร์ฟเวอร์
          const userProfile = await fetchUserProfile(parsedUser.username);
          setUser(userProfile); // ตั้งค่าข้อมูลโปรไฟล์ที่ได้จาก fetchUserProfile
        }
      }
    };

    fetchProfile();
  }, [email]);

  // ฟังก์ชันเพื่อปิด nav เมื่อคลิกนอก nav
  const handleClickOutside = (event) => {
    if (navRef.current && !navRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };
  console.log(user);
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // ฟังก์ชัน logout
  const handleLogout = () => {
    console.log('Logout action');
    Cookies.remove('user'); // ลบ cookie ของผู้ใช้
    setIsOpen(false); // ปิดเมนูหรือตัวแสดงผลอื่น ๆ ที่เปิดอยู่
    window.location.reload(); // รีเฟรชหน้า
  };

  return (
    <div>
      {/* ปุ่มสำหรับเปิดแถบ nav */}
      <button onClick={handleToggle} className="cursor-pointer">
        <div className="flex">
          <img
            className="rounded-full w-10 h-10 object-cover"
            src={
              user?.profile_image
                ? user.profile_image
                : 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png'
            }
          />
          <div className="ml-3 mr-5 flex items-center">{user?.username}</div>
        </div>
      </button>

      {/* แถบ nav ด้านขวา */}
      <div
        ref={navRef}
        className={`fixed top-0 right-0 h-full w-64 bg-white shadow-lg z-50 transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } transition-transform duration-300 ease-in-out`}
      >
        <div className="pl-4 pr-4 pt-4 h-full flex flex-col">
          <button
            onClick={handleToggle}
            className="px-4 py-2 mb-4 cursor-pointer bg-black text-white rounded-md"
          >
            Close
          </button>
          <button
            onClick={handleMyProfile}
            className="px-4 py-2 text-black hover:bg-gray-100 w-full items-start flex"
          >
            <FaUser size={20} />
            &nbsp;&nbsp;&nbsp;Profile
          </button>
          <button
            onClick={() => {
              router.push('../favorite-posts');
            }}
            className="px-4 py-2 text-black hover:bg-gray-100 w-full items-start flex"
          >
            <FaBookmark size={20} />
            &nbsp;&nbsp;&nbsp;Favorites
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full text-left px-4 py-2 text-black hover:bg-gray-100"
          >
            <IoLogOutSharp size={30} />
            &nbsp;Logout
          </button>

          {/* ใช้ flex-grow เพื่อทำให้ GIF อยู่ที่ด้านล่างสุด */}
          <div className="flex-grow"></div>

          {/* แสดง GIF ด้านล่างสุด */}
          <div className="flex justify-center">
            <img
              src="https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExbnB4Z2ZtdW94ZmduajdyeGs1ZmJmYzBvOXA0dGprc3pleHZjMnp2biZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/1etqTAkdpj0rkmknu5/giphy.webp"
              alt="Profile GIF"
              className="w-40 h-40 object-cover"
            />
          </div>
          <div className="flex justify-center">
            <img
              src="https://i.pinimg.com/originals/8f/78/13/8f78137556d62e751196bba11859af20.gif"
              alt="Profile GIF"
              className="w-40 h-40 object-cover"
            />
          </div>
        </div>
      </div>

      {/* ถ้ามีแถบ nav แสดงอยู่ จะให้ overflow เป็น hidden */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ease-in-out ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleToggle}
      ></div>

      {/* ส่ง prop เพื่อเปิดปิด EditProfile */}
      <EditProfile
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        user={user}
      />
    </div>
  );
};

export default ProfileToggle;
