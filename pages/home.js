import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import SearchBar from './components/searchbar';
import { HiPlus } from 'react-icons/hi';
import Cookies from 'js-cookie';
import LoginModal from './components/loginModal';
import CommentModal from './components/commentModal';
import Loading from './components/loading';

const Home = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [images, setImages] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [openModalComment, setOpenModalComment] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [loading, setLoading] = useState(true); // เริ่มต้นเป็น true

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

  // Fetch initial posts
  useEffect(() => {
    const fetchData = async () => {
      const cookieUser = Cookies.get('user');
      if (cookieUser) {
        const parsedUser = JSON.parse(cookieUser);
        setUser(parsedUser);
        console.log('ข้อมูลผู้ใช้จาก cookies:', parsedUser);
      } else {
        console.log('ไม่พบข้อมูลผู้ใช้ใน cookies');
      }

      try {
        const response = await fetch('/api/getPost', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const result = await response.json();

        if (response.ok) {
          setImages(result.data);
        } else {
          console.error('Error:', result.error);
        }
      } catch (error) {
        console.error('Error fetching posts:', error);
        alert('An error occurred while fetching posts.');
      } finally {
        // ปิด loading modal หลังจาก fetch เสร็จสิ้น ไม่ว่าจะสำเร็จหรือเกิด error
        setTimeout(() => {
          setLoading(false);
        }, 700);
      }
    };

    fetchData();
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

        {/* ใช้ SearchBar Component */}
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

      {/* ส่วนแสดงรูปภาพแบบ Masonry */}
      <div className="p-20">
        <div
          className="masonry-grid"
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
      </div>

      <LoginModal isOpen={openModal} onClose={toggleModal} />
      <Loading isLoading={loading} />
      <CommentModal
        isOpen={openModalComment}
        onClose={toggleModalComment}
        image={images[selectedImageIndex]}
        user={user}
      />
    </div>
  );
};

export default Home;
