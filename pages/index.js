import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import Carousel from './components/carousel';
import { HiArrowNarrowRight } from 'react-icons/hi';
import { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import Cookies from 'js-cookie';

const Home = () => {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const userCookie = Cookies.get('user');

    if (userCookie) {
      try {
        setUser(JSON.parse(userCookie)); // ตั้งค่าผู้ใช้ถ้ามีข้อมูลใน cookie
      } catch (error) {
        console.error('Error parsing user cookie:', error);
      }
    }
  }, []);

  console.log(user);

  return (
    <>
      <div className="bg-[url('/image/paper_texture.jpg')] bg-cover bg-no-repeat min-h-screen font-kimchi">
        {' '}
        {/* ใช้ font-kimchi ที่ container หลัก */}
        <div className="bg-black text-white flex justify-between items-center p-4 font-kimchi">
          {' '}
          {/* เปลี่ยนเป็น font-kimchi */}
          <button
            onClick={() => router.push('./home')}
            className="mx-5 text-5xl font-bold"
          >
            ARTBANBAN
          </button>
          {user ? (
            <div className="mx-">
              <ProfileToggle />
            </div> // แสดง div เปล่า ถ้าไม่มีค่า user.username
          ) : (
            <div className="flex gap-3 mx-4">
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
        <div className="bg-white-400 min-h-auto p-4 flex">
          <div className="w-4/5">
            <div className="flex ml-17">
              <div className="">
                <Carousel />
              </div>
              <div className=" w-80">
                <p className="text-black ml-3 mt-24 flex justify-end items-center text-2xl">
                  Have the courage to let your art be seen. Your creativity is a
                  voice that speaks volumes, telling stories and emotions words
                  alone cannot express. Dare to share it with the world.
                </p>
              </div>
            </div>

            <div className="flex">
              <div className=" mt-36 flex">
                <div className="relative p-4 bg-black border-4 border-black w-[400px] h-[220px] flex justify-center items-center">
                  <img
                    src="https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExOW1sdTlka3A2emNtM2NzaGdqMnVzbng1ZmJ4eWZ6aDdsOGIxZ2dwNyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/LrLWYpxQEgRwDCTpbL/giphy.webp"
                    className="w-full h-full object-cover"
                    alt="Sample Image"
                  />
                </div>
                <div className="text-black ml-5 flex justify-end items-center w-52 text-2xl">
                  Be brave enough to show your art. It's a piece of your soul
                  that the world deserves to see.
                </div>
              </div>

              <div className="bg-purple-500 w-auto mt-20 h-[220px]  ml-20 flex">
                <div className="relative p-4 bg-black border-4 border-black w-[400px] h-[220px] flex justify-center items-center">
                  <img
                    src="https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbm0wdXFnbnBxcDh4aGpuaWx3b2l4azdpdjJ3dHFtd2pkeHF3d29qbiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Szb1B3VkJpm0pvHWeF/giphy.webp"
                    className="w-full h-full object-cover"
                    alt="Sample Image"
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className=" text-[12rem] leading-[12rem] item-center text-center">
              Post your art
            </div>
            <div className="flex justify-center mt-20">
              <button
                className="bg-black text-white rounded-full w-96 h-14 flex align-middle justify-center items-center text-3xl"
                onClick={() => router.push('./home')}
              >
                Let's go
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Home;
