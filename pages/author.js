import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import LoginModal from './components/loginModal';
import ProfileToggle from './components/profileToggle';
import { HiPlus } from 'react-icons/hi';
import { Button } from 'flowbite-react';
import Cookies from 'js-cookie';

// Import ฟังก์ชันจากไฟล์ api.js
import {
  fetchAuthorInfo,
  fetchUserProfile,
  fetchAuthorPosts,
  handleFollow,
} from '../utils/api';
import CommentModal from './components/commentModal';
import EditProfile from './components/editProfile';
import SearchBar from './components/searchbar';

const Author = () => {
  const [images, setImages] = useState([]); // สำหรับเก็บข้อมูลโพสต์
  const [authorInfo, setAuthorInfo] = useState({}); // เก็บข้อมูลผู้ใช้เป็น object
  const [postCount, setPostCount] = useState(0); // เก็บจำนวนโพสต์
  const [openModal, setOpenModal] = useState(false);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null); // สถานะใหม่เพื่อเก็บข้อมูลโปรไฟล์
  const [isFollowing, setIsFollowing] = useState(false); // เพิ่มสถานะติดตาม
  const [openModalComment, setOpenModalComment] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null); // สถานะสำหรับเก็บ index ของรูปที่ถูกคลิก
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const router = useRouter();

  const toggleModal = () => {
    setOpenModal(!openModal);
  };

  const handleEditProfileClick = () => {
    setIsEditProfileOpen(true); // เปิด modal
  };

  const handleProfileUpdate = (newUsername) => {
    console.log('Updated username:', newUsername);

    // เปลี่ยนเส้นทางไปยัง path ใหม่
    router.push(`/author?author=${newUsername}`).then(() => {
      // รีเฟรชหน้าเมื่อการเปลี่ยนเส้นทางเสร็จสิ้น
      router.reload();
    });
  };
  const handleImageClick = (index) => {
    setSelectedImageIndex(index); // ตั้งค่า index ของรูปที่ถูกคลิก
    setOpenModalComment(true);
  };

  const toggleModalComment = () => {
    setOpenModalComment(!openModalComment);
  };

  useEffect(() => {
    const fetchAuthorData = async () => {
      const cookieUser = Cookies.get('user');
      const parsedUser = cookieUser ? JSON.parse(cookieUser) : null;
      setUser(parsedUser);

      try {
        const { author: authorFromUrl } = router.query;
        if (!authorFromUrl) return;

        // 1. ดึงข้อมูลผู้ใช้จาก API
        const authorInfoData = await fetchAuthorInfo(authorFromUrl);
        setAuthorInfo(authorInfoData);

        // 2. ดึงข้อมูลโปรไฟล์ของ user
        if (parsedUser?.username) {
          const userProfileData = await fetchUserProfile(parsedUser.username);
          setUserProfile(userProfileData);

          // ตรวจสอบว่าผู้ใช้กำลังติดตาม authorInfo อยู่หรือไม่
          if (userProfileData?.following?.includes(authorInfoData?.username)) {
            setIsFollowing(true);
          } else {
            setIsFollowing(false);
          }
        }

        // 3. ดึงข้อมูลโพสต์ของผู้ใช้
        const posts = await fetchAuthorPosts(authorFromUrl);
        setImages(posts);
        setPostCount(posts.length);
      } catch (error) {
        console.error('Error fetching data:', error);
        alert('An error occurred while fetching data.');
      }
    };

    if (router.query.author) {
      fetchAuthorData();
    }
  }, [router.query]);

  // ฟังก์ชันกดติดตาม/เลิกติดตาม
  const handleFollowClick = async () => {
    if (user && authorInfo?.username) {
      const success = await handleFollow(
        user.username,
        authorInfo.username,
        isFollowing
      ); // ส่ง isFollowing เข้าไป
      if (success) {
        setIsFollowing(!isFollowing); // สลับสถานะติดตาม

        // Fetch ข้อมูล authorInfo ใหม่หลังจากกดติดตาม/เลิกติดตาม
        const updatedAuthorInfo = await fetchAuthorInfo(authorInfo.username);
        setAuthorInfo(updatedAuthorInfo);
      }
    }
  };

  const handlePost = () => {
    if (!user) {
      setOpenModal(true);
    } else {
      router.push('./post');
    }
  };

  return (
    <div>
      <div className="bg-white text-black min-h-screen ">
        <div className="bg-black text-white flex justify-between items-center p-4 sticky top-0 z-10">
          <button
            onClick={() => router.push('./home')}
            className="mx-5 text-5xl font-bold"
            style={{ fontFamily: "'Indie Flower', cursive" }}
          >
            ARTBANBAN
          </button>
          <SearchBar />

          {user?.username ? (
            <div className="flex">
              <button className="bg-white w-10 h-10 rounded-full mr-3 items-center justify-center flex">
                <HiPlus color="black" size={200} onClick={handlePost} />
              </button>
              <ProfileToggle />
            </div>
          ) : (
            <div className="flex gap-3 mx-4">
              <button className="bg-white w-10 h-10 rounded-full mr-3 items-center justify-center flex">
                <HiPlus color="black" size={200} onClick={handlePost} />
              </button>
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

        {/* ลำดับการแสดงผลของข้อมูลผู้ใช้ */}
        <div className="flex justify-center py-10">
          <div className="flex items-center space-x-4">
            <div className="pr-10">
              <img
                src={
                  authorInfo.profile_image || 'https://via.placeholder.com/150'
                }
                alt="Profile"
                className="w-40 h-40 rounded-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-center">
              {/* เพิ่ม flex-col และ justify-center ที่นี่ */}
              <div className="flex items-center">
                <h1 className="text-2xl font-bold pb-2">
                  {authorInfo.username || 'ไม่มีข้อมูล'}
                </h1>
                {user?.username === authorInfo?.username ? null : ( // ถ้าเป็นโพสต์ของผู้ใช้เอง ให้ return null
                  <>
                    {!isFollowing ? (
                      <button
                        onClick={handleFollowClick}
                        className="ml-2 text-md rounded-lg text-white bg-[#0095f6] p-1 px-5"
                      >
                        ติดตาม
                      </button>
                    ) : (
                      <button
                        onClick={handleFollowClick}
                        className="ml-2 text-md rounded-lg text-black bg-[#efefef] p-1 px-5"
                      >
                        กำลังติดตาม
                      </button>
                    )}
                  </>
                )}
              </div>
              <div className="flex space-x-4 mt-1">
                <div>
                  <span className="font-bold">{postCount}</span> โพสต์
                </div>
                <div>
                  <span className="font-bold">
                    {authorInfo?.followers?.length || 0}
                  </span>
                  ผู้ติดตาม
                </div>
                <div>
                  <span className="font-bold">
                    {authorInfo?.following?.length || 0}
                  </span>
                  กำลังติดตาม
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* รูปภาพของผู้ใช้จะแสดงหลังจากข้อมูลผู้ใช้และสถานะถูกตั้งค่า */}
        <div
          className="masonry-grid transform w-3/4 mx-auto mt-2"
          style={{ columnCount: 3, columnGap: '16px' }}
        >
          {images.map((image, index) => (
            <div
              key={index}
              className="masonry-item"
              style={{ breakInside: 'avoid' }}
            >
              <button
                onClick={() => handleImageClick(index)} // ส่ง index ของรูปไปที่ handleImageClick
                className="w-full"
                style={{ background: 'none', border: 'none', padding: 0 }}
              >
                <img
                  src={image?.image_url}
                  alt={image.alt}
                  className="w-full h-auto object-cover rounded-md mb-4 bg-[#f0f0f0]"
                />
              </button>
            </div>
          ))}
        </div>
        <CommentModal
          isOpen={openModalComment}
          onClose={toggleModalComment}
          image={images[selectedImageIndex]} // ส่งข้อมูลของรูปที่ถูกเลือกไปยัง CommentModal
          user={user}
        />
        <LoginModal isOpen={openModal} onClose={toggleModal} />
        <EditProfile
          isOpen={isEditProfileOpen}
          onClose={() => setIsEditProfileOpen(false)}
          user={user}
          onSave={handleProfileUpdate} // ส่งฟังก์ชันที่รับค่า username กลับไป
        />
      </div>
    </div>
  );
};

export default Author;
