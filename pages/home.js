import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

const Home = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const data = [
    {
      title:
        'Sony WH-1000XM5 Wireless Buy in installments with Flowbite Wallet',
      detail:
        'This generation has some improvements, including a longer continuous battery life.',
      image:
        'https://cdn.discordapp.com/attachments/1247770579335909418/1258340373692944477/Image.png',
    },
    // เพิ่มข้อมูลอื่น ๆ ตามที่ต้องการ
  ];

  useEffect(() => {
    // ดึงข้อมูลผู้ใช้จาก localStorage เมื่อคอมโพเนนต์ถูกสร้างขึ้น
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser)); // ตั้งค่าผู้ใช้ถ้ามีข้อมูลใน localStorage
    }
  }, []);
  console.log(user);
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
