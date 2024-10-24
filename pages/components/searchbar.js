import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';

const SearchBar = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState(''); // เก็บคำค้นหา
  const [searchResults, setSearchResults] = useState([]); // เก็บผลลัพธ์การค้นหา
  const searchRef = useRef(null); // เพิ่ม useRef เพื่ออ้างอิง dropdown

  // Handle search
  const handleSearch = async (query) => {
    setSearchQuery(query); // อัปเดตคำค้นหาใน state

    if (query.trim() === '') {
      setSearchResults([]); // ล้างผลลัพธ์เมื่อไม่มีข้อความค้นหา
      return;
    }

    // เรียก API สำหรับการค้นหา
    try {
      const response = await fetch('/api/searchUsers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ searchQuery: query }), // ส่งคำค้นหาไปที่ API
      });

      const result = await response.json();
      if (response.ok) {
        setSearchResults(result.data); // อัปเดตผลลัพธ์การค้นหา
      } else {
        console.error('Error:', result.error);
      }
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  // ใช้ useEffect เพื่อตรวจจับการคลิกข้างนอก dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchResults([]); // ปิด dropdown เมื่อคลิกข้างนอก
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [searchRef]);

  return (
    <div className="relative" ref={searchRef}>
      <input
        type="text"
        className="bg-gray-200 text-black rounded-full px-4 py-2 mr-4 w-96"
        placeholder="Search users..."
        value={searchQuery}
        onChange={(e) => handleSearch(e.target.value)} // เรียกใช้ handleSearch ทุกครั้งที่พิมพ์
      />

      {/* แสดงผลลัพธ์การค้นหา */}
      {searchResults.length > 0 && (
        <div className="absolute left-0 top-full mt-1 bg-white text-black shadow-lg w-full z-10">
          <ul className="max-h-60 overflow-y-auto">
            {searchResults.map((user) => (
              <li
                key={user.id}
                className="p-2 hover:bg-gray-200 cursor-pointer"
                onClick={() => router.push(`/author?author=${user.username}`)} // เพิ่มฟังก์ชันสำหรับการคลิกผลลัพธ์
              >
                {user.username}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchBar;
