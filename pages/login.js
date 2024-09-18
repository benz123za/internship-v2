import Head from 'next/head';
import { useRouter } from 'next/router';
import React, { useState } from 'react';
import Cookies from 'js-cookie'; // นำเข้า js-cookie

const Login = () => {
  const [checked, setChecked] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  // ฟังก์ชันสำหรับเรียก API Login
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
        Cookies.set('user', JSON.stringify(result.user), { expires: 30 }); // เก็บข้อมูลใน cookie
        router.push('./');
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
    <div className="flex justify-center items-center h-screen font-caveat">
      <Head>
        <title>Login Page</title>
      </Head>
      <div className="flex grid-cols-2 w-screen">
        <div className="flex w-full">dssdfsf</div>
        <div className="flex w-full flex-col justify-center items-center">
          <img
            src="/image/login.png"
            alt="Description of the image"
            className="mb-5 w-56 h-auto"
          />

          <div className="bg-white p-5 w-80 flex justify-center">
            <form
              className="flex flex-col justify-center"
              onSubmit={handleLogin}
            >
              <input
                type="text"
                placeholder="Username"
                className="border-6 border-white p-2 mb-3 text-lg rounded-md bg-white bg-cover"
                style={{ backgroundImage: "url('/image/input.png')" }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                className="border-6 border-white p-2 mb-3 text-lg rounded-md bg-white bg-cover"
                style={{ backgroundImage: "url('/image/input.png')" }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={toggleChecked}
                className="appearance-none w-6 h-6 bg-cover"
                style={{
                  backgroundImage: checked
                    ? "url('/image/checked.png')"
                    : "url('/image/check.png')",
                  backgroundSize: 'contain',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  border: 'none',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                className="border-2 border-black bg-transparent p-2 text-lg rounded-md hover:bg-gray-200"
              >
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
