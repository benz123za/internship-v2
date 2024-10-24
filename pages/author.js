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
import Loading from './components/loading';

const Author = () => {
  const [images, setImages] = useState([]);
  const [authorInfo, setAuthorInfo] = useState({});
  const [postCount, setPostCount] = useState(0);
  const [openModal, setOpenModal] = useState(false);
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [openModalComment, setOpenModalComment] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [loading, setLoading] = useState(true); // เริ่มต้นเป็น true
  const router = useRouter();
  const toggleModal = () => setOpenModal(!openModal);
  const handleProfileUpdate = (newUsername) => {
    console.log('Updated username:', newUsername);
    router
      .push(`/author?author=${newUsername || authorInfo?.username}`)
      .then(() => router.reload());
  };

  const handleImageClick = (index) => {
    setSelectedImageIndex(index);
    setOpenModalComment(true);
  };

  const toggleModalComment = () => setOpenModalComment(!openModalComment);

  useEffect(() => {
    const fetchAuthorData = async () => {
      const cookieUser = Cookies.get('user');
      const parsedUser = cookieUser ? JSON.parse(cookieUser) : null;
      setUser(parsedUser);

      try {
        const { author: authorFromUrl } = router.query;
        if (!authorFromUrl) return;

        const authorInfoData = await fetchAuthorInfo(authorFromUrl);
        setAuthorInfo(authorInfoData);

        if (parsedUser?.username) {
          const userProfileData = await fetchUserProfile(parsedUser.username);
          setUserProfile(userProfileData);

          if (userProfileData?.following?.includes(authorInfoData?.username)) {
            setIsFollowing(true);
          } else {
            setIsFollowing(false);
          }
        }

        const posts = await fetchAuthorPosts(authorFromUrl);
        setImages(posts);
        setPostCount(posts.length);
      } catch (error) {
        console.error('Error fetching data:', error);
        alert('An error occurred while fetching data.');
      } finally {
        setTimeout(() => {
          setLoading(false);
        }, 700);
      }
    };

    if (router.query.author) {
      fetchAuthorData();
    }
  }, [router.query]);

  const handleFollowClick = async () => {
    setLoading(true);
    if (user && authorInfo?.username) {
      const success = await handleFollow(
        user.username,
        authorInfo.username,
        isFollowing
      );
      if (success) {
        setIsFollowing(!isFollowing);

        const updatedAuthorInfo = await fetchAuthorInfo(authorInfo.username);
        setAuthorInfo(updatedAuthorInfo);
        setLoading(false);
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
      <div className="bg-[url('/image/paper_texture.jpg')] bg-cover bg-no-repeat min-h-screen font-kimchi">
        <div className="bg-black text-white flex justify-between items-center p-4 sticky top-0 z-10">
          <button
            onClick={() => router.push('./home')}
            className="mx-5 text-5xl font-bold"
          >
            ARTBANBAN
          </button>
          <SearchBar />

          {user?.username ? (
            <div className="flex">
              <button className="bg-white w-10 h-10 rounded-full mr-3 items-center justify-center flex">
                <HiPlus color="black" size={200} onClick={handlePost} />
              </button>
              <ProfileToggle email={user?.email} />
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

        {/* Author Info Section */}
        <div className="flex justify-center py-10">
          <div className="flex items-center space-x-4">
            <div className="pr-10">
              <img
                src={
                  authorInfo.profile_image ||
                  'https://static.vecteezy.com/system/resources/thumbnails/020/911/730/small_2x/profile-icon-avatar-icon-user-icon-person-icon-free-png.png'
                }
                alt="Profile"
                className="w-40 h-40 rounded-full object-cover border-8 border-black"
              />
            </div>
            <div className="flex flex-col justify-center">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold pb-2">
                  {authorInfo.username || 'ไม่มีข้อมูล'}
                </h1>

                {/* ถ้า authorInfo.username ตรงกับ userProfile.username ให้แสดงปุ่มแก้ไขโปรไฟล์ */}
                {user?.username === authorInfo?.username ||
                user?.email === authorInfo?.email ? (
                  <button
                    onClick={() => setIsEditProfileOpen(true)}
                    className="ml-2 text-md rounded-lg text-white bg-[#0095f6] p-1 px-5"
                  >
                    แก้ไขโปรไฟล์
                  </button>
                ) : (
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
                  &nbsp;ผู้ติดตาม
                </div>
                <div>
                  <span className="font-bold">
                    {authorInfo?.following?.length || 0}
                  </span>
                  &nbsp;กำลังติดตาม
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Images Section */}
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
                onClick={() => handleImageClick(index)}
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
          image={images[selectedImageIndex]}
          user={user}
        />
        <LoginModal isOpen={openModal} onClose={toggleModal} />
        <EditProfile
          isOpen={isEditProfileOpen}
          onClose={() => setIsEditProfileOpen(false)}
          user={user}
          onSave={handleProfileUpdate}
        />
        <Loading isLoading={loading} />
      </div>
    </div>
  );
};

export default Author;
