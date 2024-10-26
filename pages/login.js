import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import Cookies from 'js-cookie';
import LoginWithGoogle from './components/loginWithGoogle';

const Login = () => {
  const [checked, setChecked] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  // ฟังก์ชันสำหรับเรียก API Login แบบปกติ
  const handleLogin = async (e) => {
    e.preventDefault();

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
        console.log('เข้าสู่ระบบสำเร็จ:', result);
        if (checked) {
          Cookies.set('user', JSON.stringify(result.user), { expires: 30 });
        } else {
          Cookies.set('user', JSON.stringify(result.user));
        }
        router.back();
      } else {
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
    <div className="relative flex justify-center items-center h-screen bg-gray-100 font-kimchi">
      <Head>
        <title>Login Page</title>
      </Head>

      {/* ปุ่ม Back to home */}
      <button
        onClick={() => router.push('/')} // นำทางไปหน้าแรกเมื่อคลิกปุ่ม
        className="w-28 h-10 border-2 border-black rounded-md absolute top-4 left-4"
      >
        Back to home
      </button>

      <div className="bg-white p-8 rounded-lg shadow-md w-96">
        <h1 className="text-4xl font-bold text-center mb-6">
          Login to ARTBANBAN
        </h1>

        <LoginWithGoogle type="Login" />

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
            <button
              type="button"
              onClick={() => {
                router.push('./register');
              }}
              className="text-md ml-1 text-purple-600 underline"
            >
              Don't have an account?
            </button>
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
