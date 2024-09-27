import Cookies from 'js-cookie';
import { useRouter } from 'next/router';
import React, { useState, useEffect, useRef } from 'react';
import EditProfile from '../editProfile';

const ProfileToggle = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false); // State to control EditProfile visibility
  const [user, setUser] = useState(null);
  const navRef = useRef(null);
  const router = useRouter();

  // ฟังก์ชันเพื่อสลับการแสดง nav เมื่อคลิกปุ่ม
  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    // ดึงข้อมูลผู้ใช้จาก localStorage เมื่อคอมโพเนนต์ถูกสร้างขึ้น
    const cookieUser = Cookies.get('user');
    if (cookieUser) {
      setUser(JSON.parse(cookieUser)); // ตั้งค่าผู้ใช้ถ้ามีข้อมูลใน localStorage
    }
  }, []);

  // ฟังก์ชันเพื่อปิด nav เมื่อคลิกนอก nav
  const handleClickOutside = (event) => {
    if (navRef.current && !navRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };

  const handleEditProfile = () => {
    setIsEditProfileOpen(true); // Open the EditProfile modal
  };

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
            className="rounded-full w-10 h-10"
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
        <div className="p-4">
          <button
            onClick={handleToggle}
            className="px-4 py-2 mb-4 cursor-pointer bg-black text-white rounded-md"
          >
            Close
          </button>
          <button
            onClick={handleEditProfile}
            className="px-4 py-2 text-black hover:bg-gray-100 w-full items-start flex"
          >
            Edit profile
          </button>
          <a href="#" className="block px-4 py-2 text-black hover:bg-gray-100">
            Link 2
          </a>
          <button
            onClick={handleLogout}
            className="block w-full text-left px-4 py-2 text-black hover:bg-gray-100"
          >
            Logout
          </button>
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
