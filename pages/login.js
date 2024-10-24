import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import Cookies from 'js-cookie'; // นำเข้า js-cookie
import LoginWithGoogle from './components/loginWithGoogle';

const Login = () => {
  const [checked, setChecked] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  // ฟังก์ชันสำหรับเรียก API Login แบบปกติ
  const handleLogin = async (e) => {
    e.preventDefault(); // ป้องกันการรีเฟรชหน้า

    // ตรวจสอบว่ามีการกรอกชื่อผู้ใช้และรหัสผ่านหรือไม่
    if (!username || !password) {
      alert('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
      return;
    }

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (response.ok) {
        // หากเข้าสู่ระบบสำเร็จ
        console.log('เข้าสู่ระบบสำเร็จ:', result);
        if (checked) {
          Cookies.set('user', JSON.stringify(result.user), { expires: 30 }); // เก็บข้อมูลใน cookies
        } else {
          Cookies.set('user', JSON.stringify(result.user)); // ไม่ระบุวันหมดอายุ
        }
        router.back();
      } else {
        // หากเข้าสู่ระบบไม่สำเร็จ
        console.error('Error:', result.error);
        alert(`Login failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Error during login:', error);
      alert('An error occurred during login.');
    }
  };

  const toggleChecked = () => {
    setChecked(!checked);
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100 font-kimchi">
      <Head>
        <title>Login Page</title>
      </Head>
      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 className="text-4xl font-bold text-center mb-6">
          Login to ARTBANBAN
        </h1>

        <LoginWithGoogle />

        <form onSubmit={handleLogin} className="flex flex-col">
          <input
            type="text"
            placeholder="Username"
            className="border-2 border-gray-300 p-2 mb-3 text-lg rounded-md"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="border-2 border-gray-300 p-2 mb-3 text-lg rounded-md"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <label className="flex items-center mb-4">
            <div
              onClick={toggleChecked}
              className={`w-10 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${
                checked ? 'bg-green-500' : 'bg-gray-300'
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  checked ? 'translate-x-4' : ''
                }`}
              ></div>
            </div>
            <span className="text-sm ml-3">Remember Me</span>
          </label>
          <button
            type="submit"
            className="bg-blue-500 text-white p-2 text-lg rounded-md hover:bg-blue-600"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
