import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import Carousel from './components/carousel';
import { HiArrowNarrowRight } from 'react-icons/hi';
const Home = () => {
  const router = useRouter();
  return (
    <>
      <div className='h-100dvh'>
        <div className="bg-gray-800 text-white flex justify-between items-center p-4">
          <div
            className="mx-5 text-5xl font-bold"
            style={{ fontFamily: "'Indie Flower', cursive" }}
          >
            ARTBANBAN
          </div>
          <div className="mx-20">
            <Button onClick={() => router.push('./login')}>Login</Button>
          </div>
        </div>
        <div className="bg-white-400 min-h-auto p-4 flex">
          <div className="w-4/5">
            <div className="flex ml-17">
              <div className="">
                <Carousel />
              </div>
              <div className=" w-80">
                <p
                  className="text-black ml-3 mt-24 flex justify-end items-center text-2xl"
                  style={{ fontFamily: "'Indie Flower', cursive" }}
                >
                  Have the courage to let your art be seen. Your creativity is a
                  voice that speaks volumes, telling stories and emotions words
                  alone cannot express. Dare to share it with the world.
                </p>
              </div>
            </div>
            <div className="flex">
              <div className=" mt-36 flex">
                <div className="relative p-4 bg-[#1c1c1c] border-4 border-[#1c1c1c] w-[400px] h-[220px] flex justify-center items-center">
                  <img
                    src="https://assets.ch3plus.com/newsch/2022/07/656054567373.jpg"
                    className="w-full h-full object-cover"
                    alt="Sample Image"
                  />
                </div>
                <div
                  className="text-black ml-3 flex justify-end items-center w-52 text-2xl"
                  style={{ fontFamily: "'Indie Flower', cursive" }}
                >
                  Be brave enough to show your art. It's a piece of your soul
                  that the world deserves to see.
                </div>
              </div>
              <div className="bg-purple-500 w-auto mt-20 h-[220px]  ml-20 flex">
                <div className="relative p-4 bg-[#1c1c1c] border-4 border-[#1c1c1c] w-[400px] h-[220px] flex justify-center items-center">
                  <img
                    src="https://image.makewebeasy.net/makeweb/m_1920x0/fUGuVA9dy/DefaultData/168941.jpg?v=202405291424"
                    className="w-full h-full object-cover"
                    alt="Sample Image"
                  />
                </div>
              </div>
            </div>
          </div>
          <div>
            <div
              className="bg-white  text-[12rem] leading-[12rem] item-center text-center"
              style={{ fontFamily: "'Indie Flower', cursive" }}
            >
              Post your art
            </div>
            <div className="flex justify-center mt-20">
              <button
                className="bg-black text-white rounded-full w-96 h-14 flex  align-middle justify-center items-center text-3xl"
                style={{ fontFamily: "'Indie Flower', cursive" }}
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
