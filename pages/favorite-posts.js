import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import { HiPlus } from 'react-icons/hi';
import Cookies from 'js-cookie';
import LoginModal from './components/loginModal';
import CommentModal from './components/commentModal';
import SearchBar from './components/searchbar';
import Loading from './components/loading';

const MyFavPosts = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [images, setImages] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [openModalComment, setOpenModalComment] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [authorInfo, setAuthorInfo] = useState([]);
  const [loading, setLoading] = useState(true); // เริ่มต้นเป็น true
  console.log(user);
  const toggleModal = () => {
    setOpenModal(!openModal);
  };

  const handlePost = () => {
    if (!user) {
      setOpenModal(true);
    } else {
      router.push('./post');
    }
  };

  const toggleModalComment = () => {
    setOpenModalComment(!openModalComment);
  };
  console.log(images);

  useEffect(() => {
    const fetchUserProfile = async (identifier, type) => {
      try {
        const response = await fetch('/api/getUserProfile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            [type]: identifier, // ใช้ key เป็น email หรือ username
          }),
        });

        const result = await response.json();
        if (response.ok) {
          setAuthorInfo(result.data[0]);
        } else {
          console.error('Error:', result.error);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      } finally {
        setTimeout(() => {
          setLoading(false);
        }, 700);
      }
    };

    const fetchData = async (identifier, type) => {
      try {
        const response = await fetch('/api/getMyFavoritePosts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            identifier: identifier,
            type,
          }),
        });

        const result = await response.json();

        if (response.ok) {
          // ตรวจสอบว่าทุกโพสต์มีข้อมูลภาพหรือไม่
          const validImages = result.data.filter((post) => post.image_url);
          setImages(validImages); // แสดงเฉพาะโพสต์ที่มีรูปภาพ
        } else {
          console.error('Error:', result.error);
        }
      } catch (error) {
        console.error('Error fetching favorite posts:', error);
      }
    };

    const cookieUser = Cookies.get('user');
    if (cookieUser) {
      try {
        const parsedUser = JSON.parse(cookieUser);
        setUser(parsedUser);

        // ตรวจสอบว่ามี user.id หรือไม่ ถ้ามีจะส่ง email แทน username
        const identifierType = parsedUser.id ? 'email' : 'username';
        const identifierValue = parsedUser.id
          ? parsedUser.email
          : parsedUser.username;

        // ดึงข้อมูลโปรไฟล์
        fetchUserProfile(identifierValue, identifierType);
        // ดึงข้อมูลโพสต์ที่ชื่นชอบ
        fetchData(identifierValue, identifierType);
      } catch (error) {
        console.error('Error parsing user cookie:', error);
      }
    }
  }, []);

  const handleImageClick = (index) => {
    setSelectedImageIndex(index);
    setOpenModalComment(true);
  };

  return (
    <div className="bg-[url('/image/paper_texture.jpg')] bg-cover bg-no-repeat min-h-screen font-kimchi">
      {/* Header */}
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

      {/* Profile Info */}
      <div className="flex items-center space-x-4 justify-center pt-10">
        <div className="pr-10">
          <img
            src={authorInfo?.profile_image || 'https://via.placeholder.com/150'}
            alt="Profile"
            className="w-40 h-40 rounded-full object-cover"
          />
        </div>
        <div>
          <div className="flex">
            <h1 className="text-2xl font-bold pb-2">
              {authorInfo?.username || 'ไม่มีข้อมูล'}
            </h1>
          </div>

          <div className="flex space-x-4 mt-1">
            <div>
              <span className="font-bold">{images.length}</span> โพสต์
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
      <div className="flex justify-center text-8xl mb-1">Favorite Posts</div>
      {/* Masonry Layout สำหรับแสดงโพสต์ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4 mx-auto max-w-7xl">
        {images.map((image, index) => (
          <div
            key={image.id}
            className="break-inside-avoid bg-white rounded-3xl shadow-md border border-gray-300 mb-4 cursor-pointer"
            onClick={() => handleImageClick(index)}
          >
            <img
              src={image.image_url}
              alt="Favorite Post"
              className="w-full h-auto max-w-full rounded-3xl"
            />
            <div className="text-black mt-2 p-2">
              <p className="font-bold">{image.author}</p>
              <p className="text-sm">{image?.title || 'No caption provided'}</p>
            </div>
          </div>
        ))}
      </div>

      <LoginModal isOpen={openModal} onClose={toggleModal} />
      <CommentModal
        isOpen={openModalComment}
        onClose={toggleModalComment}
        image={images[selectedImageIndex]}
        user={user}
      />
      <Loading isLoading={loading} />
    </div>
  );
};

export default MyFavPosts;
