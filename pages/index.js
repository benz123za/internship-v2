import Layout from '@/layouts/testlayout';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

const Home = () => {
  const router = useRouter();
  const data = [
    {
      title:
        'Sony WH-1000XM5 Wireless Buy in installments with Flowbite Wallet',
      detail:
        'This generation has some improvements, including a longer continuous battery life.',
      image:
        'https://cdn.discordapp.com/attachments/1247770579335909418/1258340373692944477/Image.png',
    },
  ];

  useEffect(() => {
    localStorage.setItem('data', JSON.stringify(data));
  }, []);

  return (
    <>
      <img
        src="https://static.wixstatic.com/media/2e2a49_db29dbd54f594c648ec3807b118e6718~mv2.jpg/v1/fill/w_1891,h_1005,al_c,q_85,usm_0.66_1.00_0.01,enc_auto/2e2a49_db29dbd54f594c648ec3807b118e6718~mv2.jpg"
        className="h-2/6 w-full object-cover"
      />
      <div className="h-screen bg-gray-200">Content Section 1</div>
      <div className="h-screen bg-gray-300">Content Section 2</div>
      <div className="h-screen bg-gray-400">Content Section 3</div>
    </>
  );
};

export default Layout(Home);
