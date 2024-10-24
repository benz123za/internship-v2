import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import { HiPlus } from 'react-icons/hi';
import Cookies from 'js-cookie';
import LoginModal from './components/loginModal';
import CommentModal from './components/commentModal';
import SearchBar from './components/searchbar';

const Home = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [images, setImages] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [openModalComment, setOpenModalComment] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null); // สถานะสำหรับเก็บ index ของรูปที่ถูกคลิก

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

  useEffect(() => {
    // สร้างฟังก์ชัน async แยกออกมา
    const fetchData = async () => {
      // ดึงข้อมูลผู้ใช้จากคุกกี้
      const cookieUser = Cookies.get('user');
      if (cookieUser) {
        try {
          setUser(JSON.parse(cookieUser)); // ตั้งค่าผู้ใช้ถ้ามีข้อมูลในคุกกี้
        } catch (error) {
          console.error('Error parsing user cookie:', error);
        }
      }

      // ดึงข้อมูลจาก API getPost
      try {
        const response = await fetch('/api/getPost', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        const result = await response.json();

        if (response.ok) {
          // ดึงข้อมูลสำเร็จ นำข้อมูลมาเก็บใน state
          setImages(result.data); // สมมติว่าข้อมูลที่ได้เป็น array ของรูปภาพ
        } else {
          console.error('Error:', result.error);
        }
      } catch (error) {
        console.error('Error fetching posts:', error);
        alert('An error occurred while fetching posts.');
      }
    };

    // เรียกใช้งานฟังก์ชัน fetchData
    fetchData();
  }, []);

  const handleImageClick = (index) => {
    setSelectedImageIndex(index); // ตั้งค่า index ของรูปที่ถูกคลิก
    setOpenModalComment(true);
  };

  return (
    <div>
      <div className="bg-black text-white flex justify-between items-center p-4">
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
      <div className="p-20">
        {/* ส่วนแสดงรูปภาพแบบ Masonry */}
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
      </div>
      <LoginModal isOpen={openModal} onClose={toggleModal} />
      <CommentModal
        isOpen={openModalComment}
        onClose={toggleModalComment}
        image={images[selectedImageIndex]} // ส่งข้อมูลของรูปที่ถูกเลือกไปยัง CommentModal
        user={user}
      />
    </div>
  );
};

export default Home;
