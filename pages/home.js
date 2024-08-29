import { useRouter } from 'next/router';
import { useEffect } from 'react';

const Home = () => {
  const router = useRouter();
  const data = [
    {
      title: "Sony WH-1000XM5 Wireless Buy in installments with Flowbite Wallet",
      detail: "This generation has some improvements, including a longer continuous battery life.",
      image: "https://cdn.discordapp.com/attachments/1247770579335909418/1258340373692944477/Image.png"
    },
    // เพิ่มข้อมูลอื่น ๆ ตามที่ต้องการ
  ];

  useEffect(() => {
    localStorage.setItem('data', JSON.stringify(data));
  }, []);

  const handleClick = () => {
    router.push('/test2');
  };

  return (
    <div>
      <h1>Home Page</h1>
      <button onClick={handleClick}>Go to Test2 Page</button>
    </div>
  );
};

export default Home;
