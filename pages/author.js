import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import LoginModal from './components/loginModal';
import ProfileToggle from './components/profileToggle';
import { HiPlus } from 'react-icons/hi';
import { Button } from 'flowbite-react';
import Cookies from 'js-cookie';

const Author = () => {
  const [images, setImages] = useState([]); // สำหรับเก็บข้อมูลโพสต์
  const [authorInfo, setAuthorInfo] = useState({}); // เก็บข้อมูลผู้ใช้เป็น object
  const [postCount, setPostCount] = useState(0); // เก็บจำนวนโพสต์
  const [openModal, setOpenModal] = useState(false);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null); // สถานะใหม่เพื่อเก็บข้อมูลโปรไฟล์
  const [isFollowing, setIsFollowing] = useState(false); // เพิ่มสถานะติดตาม

  const router = useRouter();
  const toggleModal = () => {
    setOpenModal(!openModal);
  };

  useEffect(() => {
    const fetchAuthorData = async () => {
      const cookieUser = Cookies.get('user');
      const parsedUser = cookieUser ? JSON.parse(cookieUser) : null;
      setUser(parsedUser);

      try {
        const { author: authorFromUrl } = router.query;
        if (!authorFromUrl) return;

        // 1. ดึงข้อมูลผู้ใช้จาก API getAuthorInfo โดยใช้ author จาก URL
        const userResponse = await fetch('/api/getAuthorInfo', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username: authorFromUrl }), // ส่ง author ผ่าน body
        });

        const userResult = await userResponse.json();

        if (userResponse.ok) {
          setAuthorInfo(userResult.data[0] || {}); // ตั้งค่าข้อมูล author เป็น object หรือว่างเปล่า
        } else {
          console.error('Error fetching user data:', userResult.error);
        }

        // 2. ดึงข้อมูลโปรไฟล์ของ user
        if (parsedUser?.username) {
          const userProfileResponse = await fetch('/api/getUserProfile', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username: parsedUser.username }),
          });

          const userProfileResult = await userProfileResponse.json();

          if (userProfileResponse.ok) {
            setUserProfile(userProfileResult.data[0] || {}); // ตั้งค่าข้อมูล userProfile เป็น object หรือว่างเปล่า

            // ตรวจสอบว่าผู้ใช้กำลังติดตาม authorInfo อยู่หรือไม่
            if (
              userProfileResult.data[0]?.following?.includes(
                userResult.data[0]?.username
              )
            ) {
              setIsFollowing(true);
            } else {
              setIsFollowing(false);
            }
          } else {
            console.error(
              'Error fetching user profile:',
              userProfileResult.error
            );
          }
        }

        // 3. เมื่อดึงข้อมูลผู้ใช้และสถานะติดตามเสร็จแล้ว ค่อยดึงข้อมูลโพสต์
        const postResponse = await fetch('/api/getAuthorPost', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ author: authorFromUrl }), // ส่ง author ผ่าน body
        });

        const postResult = await postResponse.json();

        if (postResponse.ok) {
          setImages(postResult.data); // ตั้งค่าข้อมูลโพสต์ที่ได้จาก API
          setPostCount(postResult.data.length); // นับจำนวนโพสต์จากความยาวของ array
        } else {
          console.error('Error fetching posts:', postResult.error);
        }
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
  const handleFollow = async () => {
    try {
      const followResponse = await fetch('/api/followAndUnfollow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: user?.username,
          target: authorInfo?.username,
        }),
      });

      const followResult = await followResponse.json();
      if (followResponse.ok) {
        setIsFollowing(!isFollowing); // สลับสถานะติดตาม
      } else {
        console.error('Error:', followResult.error);
      }
    } catch (error) {
      console.error('Error processing follow/unfollow:', error);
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
      <div className="bg-white text-black min-h-screen w-sc">
        <div className="bg-black text-white flex justify-between items-center p-4">
          <button
            onClick={() => router.push('./')}
            className="mx-5 text-5xl font-bold"
            style={{ fontFamily: "'Indie Flower', cursive" }}
          >
            ARTBANBAN
          </button>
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
        <div>
          <div className="flex items-center space-x-4 justify-center py-10">
            <div className="pr-10">
              <img
                src={
                  authorInfo.profile_image || 'https://via.placeholder.com/150'
                }
                alt="Profile"
                className="w-40 h-40 rounded-full object-cover"
              />
            </div>
            <div>
              <div className="flex">
                <h1 className="text-2xl font-bold pb-2">
                  {authorInfo.username || 'ไม่มีข้อมูล'}
                </h1>
                <button
                  className={`px-4 py-2 rounded-lg ml-5 ${
                    isFollowing
                      ? 'bg-gray-300 text-black'
                      : 'bg-blue-500 text-white'
                  }`}
                  onClick={handleFollow}
                >
                  {isFollowing ? 'เลิกติดตาม' : 'ติดตาม'}
                </button>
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

        <LoginModal isOpen={openModal} onClose={toggleModal} />
      </div>
    </div>
  );
};

export default Author;
