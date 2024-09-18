import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import { HiPlus } from 'react-icons/hi';
import Cookies from 'js-cookie';
import LoginModal from './components/loginModal';

const Home = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [images, setImages] = useState([]);
  const [openModal, setOpenModal] = useState(false);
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
  useEffect(() => {
    // ดึงข้อมูลผู้ใช้จาก localStorage เมื่อคอมโพเนนต์ถูกสร้างขึ้น
    const cookieUser = Cookies.get('user');
    if (cookieUser) {
      setUser(JSON.parse(cookieUser)); // ตั้งค่าผู้ใช้ถ้ามีข้อมูลใน localStorage
    }

    const mockImages = [
      {
        url: 'https://www.wfla.com/wp-content/uploads/sites/71/2023/05/GettyImages-1389862392.jpg?w=2560&h=1440&crop=1',
        alt: 'Image 1',
      },
      {
        url: 'https://www.rover.com/blog/wp-content/uploads/cat-breathing-fast-orange-kitten-960x540.jpg',
        alt: 'Image 2',
      },
      {
        url: 'https://www.aspca.org/sites/default/files/cat-care_general-cat-care_body1-left.jpg',
        alt: 'Image 3',
      },
      {
        url: 'https://i.natgeofe.com/n/4cebbf38-5df4-4ed0-864a-4ebeb64d33a4/NationalGeographic_1468962_3x4.jpg',
        alt: 'Image 4',
      },
      {
        url: 'https://kitcat.com.sg/wp-content/uploads/2020/07/Kit-Cat.png',
        alt: 'Image 5',
      },
      {
        url: 'https://www.shutterstock.com/image-photo/cute-cat-standing-full-body-600nw-2479898847.jpg',
        alt: 'Image 6',
      },
      {
        url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaaKZjTC4W1tC685hEZQ8J8VTgLOwAqI-AzA&s',
        alt: 'Image 7',
      },
      {
        url: 'https://m.media-amazon.com/images/I/619+s5S+FfS._AC_UF1000,1000_QL80_.jpg',
        alt: 'Image 8',
      },
    ];

    setImages(mockImages);
  }, []);

  const handleImageClick = (imageUrl) => {
    // ตัวอย่าง: นำทางไปที่หน้าอื่นที่มี URL ของรูปภาพ
  };

  return (
    <div>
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
      <div className="p-20">
        {/* ส่วนแสดงรูปภาพแบบ Masonry */}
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
                onClick={() => handleImageClick(image.url)}
                className="w-full"
                style={{ background: 'none', border: 'none', padding: 0 }}
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="w-full h-auto object-cover rounded-md mb-4 bg-[#f0f0f0]"
                />
              </button>
            </div>
          ))}
        </div>
      </div>
      <LoginModal
        isOpen={openModal}
        onClose={toggleModal} // ส่งฟังก์ชันปิด modal
      />
    </div>
  );
};

export default Home;
