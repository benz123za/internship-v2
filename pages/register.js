import React, { useState } from 'react';

const RegisterPage = () => {
  // สร้าง state สำหรับเก็บข้อมูลฟอร์ม
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleRegister = async (event) => {
    event.preventDefault();
    setErrorMessage(''); // Reset ข้อความ error ก่อนหน้า
    setSuccessMessage(''); // Reset ข้อความ success ก่อนหน้า

    try {
      // เรียก API register
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        // แสดงข้อความ error ถ้าเกิดข้อผิดพลาดจาก API
        setErrorMessage(data.error || 'An error occurred during registration.');
        return;
      }

      // ถ้าลงทะเบียนสำเร็จ
      setSuccessMessage('Registration successful! You can now log in.');
      setUsername('');
      setEmail('');
      setPassword('');
    } catch (error) {
      // จัดการข้อผิดพลาดที่เกิดจากการส่ง request ไม่สำเร็จ
      setErrorMessage('Failed to connect to the server.');
      console.error('Error during registration:', error);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen font-kimchi text-2xl">
      {/* เพิ่ม class text-2xl ที่ container หลัก */}
      <form
        onSubmit={handleRegister}
        className="bg-white p-6 rounded-lg shadow-md"
      >
        <h2 className="font-bold mb-4 text-4xl">Register</h2>

        {errorMessage && <p className="text-red-500 mb-4">{errorMessage}</p>}
        {successMessage && (
          <p className="text-green-500 mb-4">{successMessage}</p>
        )}

        <div className="mb-4">
          <label htmlFor="username" className="block font-bold mb-2">
            Username:
          </label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="email" className="block font-bold mb-2">
            Email:
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="password" className="block font-bold mb-2">
            Password:
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
            required
          />
        </div>

        <button
          type="submit"
          className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600"
        >
          Register
        </button>
      </form>
    </div>
  );
};

export default RegisterPage;
