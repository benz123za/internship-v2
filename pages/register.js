import React, { useState, useEffect } from 'react';
import Register from '../components/register';

const Page = () => {
  // สร้าง State สำหรับเก็บข้อมูลจากฟอร์ม
  const [formData, setFormData] = useState(null);

  // ฟังก์ชันสำหรับรับข้อมูลจาก Register Component
  const handleRegister = (data) => {
    setFormData(data); // เปลี่ยนค่า formData ใน State
  };

  // useEffect ทำงานเมื่อ formData มีการเปลี่ยนแปลง
  useEffect(() => {
    if (formData) {
      console.log('ข้อมูลที่ได้รับจากฟอร์ม:', formData);

      // ตรวจสอบว่ามีข้อมูลที่จำเป็นครบหรือไม่
      if (!formData.email || !formData.password || !formData.username) {
        console.error('กรุณากรอกข้อมูลให้ครบถ้วน');
        return;
      }

      // เรียกใช้ API register
      const registerUser = async () => {
        try {
          const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: formData.email,
              password: formData.password,
              username: formData.username,
            }),
          });

          if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to register user');
          }

          const result = await response.json();
          console.log('ผลลัพธ์จาก API:', result);
          // แสดงข้อความความสำเร็จหรือนำทางไปยังหน้าอื่นตามที่ต้องการ
        } catch (error) {
          console.error('เกิดข้อผิดพลาดในการลงทะเบียน:', error.message);
        }
      };

      registerUser();
    }
  }, [formData]);

  return (
    <div className="flex">
      <div className="bg-beige w-full h-screen flex justify-center items-center">
        <Register onRegister={handleRegister} />
      </div>
      <div className="bg-blue-grey w-full h-screen flex justify-center items-center">
        <div className="flex justify-center items-center h-full">
          <img
            className="object-contain h-full"
            src="https://cdn.discordapp.com/attachments/1224566958159040552/1250367366412501045/Editing_body_text-amico.png?ex=66865e5a&is=66850cda&hm=608d0e0364774bcb88ee27023a5b832dedc808815df451526b2ffe0de6ec65c4&"
            alt="Amico"
          />
        </div>
      </div>
    </div>
  );
};

export default Page;
