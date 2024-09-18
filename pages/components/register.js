import { Button, TextInput } from 'flowbite-react';
import React, { useState } from 'react';

const Register = ({ onRegister }) => {
  // กำหนด state สำหรับเก็บข้อมูลที่กรอกในฟอร์ม
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // ฟังก์ชันสำหรับการ Submit แบบฟอร์ม
  const handleSubmit = (event) => {
    event.preventDefault();

    // เก็บข้อมูลในตัวแปร formData
    const formData = {
      username,
      email,
      password,
      confirmPassword,
      termsAccepted,
    };

    // เรียก Callback function ที่ได้รับมาจาก props และส่ง formData กลับไป
    onRegister(formData);
  };

  return (
    <div>
      <div className="flex justify-center items-center py-6 px-4 lg:py-0 sm:px-0">
        <form
          className="space-y-4 max-w-md md:space-y-6 xl:max-w-xl"
          onSubmit={handleSubmit}
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-black">
            ยินดีต้อนรับ
          </h2>
          {/* ส่วนของฟอร์ม */}
          <div>
            <label
              htmlFor="full-name"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
            >
              ชื่อผู้ใช้งาน
            </label>
            <TextInput
              type="text"
              name="full-name"
              id="full-name"
              placeholder="e.g. Bonnie Green"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
            >
              อีเมล
            </label>
            <TextInput
              type="email"
              name="email"
              id="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
            >
              รหัสผ่าน
            </label>
            <TextInput
              type="password"
              name="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label
              htmlFor="confirm-password"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-gray-300"
            >
              ยืนยันรหัสผ่าน
            </label>
            <TextInput
              type="password"
              name="confirm-password"
              id="confirm-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex items-start space-y-3">
            <TextInput
              id="terms"
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              required
            />
            <label
              htmlFor="terms"
              className="ml-3 text-sm font-light text-gray-500 dark:text-gray-300 items-start"
            >
              โดยการลงทะเบียน
              คุณยอมรับข้อกำหนดการใช้งานและนโยบายความเป็นส่วนตัวของเว็บไซต์
            </label>
          </div>
          <Button type="submit" className="w-full h-10 text-black items-center">
            สมัครใช้งาน
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Register;
