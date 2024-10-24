import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import { HiPlus } from 'react-icons/hi';
import Cookies from 'js-cookie';
import LoginModal from './components/loginModal';
import CommentModal from './components/commentModal';
import SearchBar from './components/searchbar';

const MyFavPosts = () => {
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
    const fetchData = async (username) => {
      // ดึงข้อมูลจาก API myFavoritePosts
      try {
        const response = await fetch('/api/getMyFavoritePosts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username, // ส่ง username ไปใน body
          }),
        });

        const result = await response.json();

        if (response.ok) {
          // ดึงข้อมูลสำเร็จ นำข้อมูลมาเก็บใน state
          setImages(result.data); // สมมติว่าข้อมูลที่ได้เป็น array ของรูปภาพ
        } else {
          console.error('Error:', result.error);
        }
      } catch (error) {
        console.error('Error fetching favorite posts:', error);
        alert('An error occurred while fetching favorite posts.');
      }
    };

    // ดึงข้อมูลผู้ใช้จากคุกกี้
    const cookieUser = Cookies.get('user');
    if (cookieUser) {
      try {
        const parsedUser = JSON.parse(cookieUser);
        setUser(parsedUser); // ตั้งค่าผู้ใช้ถ้ามีข้อมูลในคุกกี้
        fetchData(parsedUser.username); // เรียก fetchData ด้วย username หลังจากตั้งค่า user
      } catch (error) {
        console.error('Error parsing user cookie:', error);
      }
    }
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

      {/* Masonry Layout สำหรับแสดงโพสต์ */}
      <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 p-4">
        {images.map((image, index) => (
          <div
            key={image.id}
            className="break-inside-avoid bg-white rounded-lg shadow-md border border-gray-300 mb-4 cursor-pointer" // ป้องกันการแบ่งโพสต์ใน Masonry
            onClick={() => handleImageClick(index)}
          >
            <img
              src={image.image_url}
              alt="Favorite Post"
              className="w-full h-auto max-w-full rounded-lg" // กำหนดขนาดสูงสุดของภาพให้พอดี
            />
            <div className="text-black mt-2 p-2">
              <p className="font-bold">{image.author}</p>
              <p className="text-sm">
                {image.caption || 'No caption provided'}
              </p>
            </div>
          </div>
        ))}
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

export default MyFavPosts;
