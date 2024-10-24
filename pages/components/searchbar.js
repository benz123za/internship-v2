import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { CiSearch } from 'react-icons/ci';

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
    <div className="relative w-full max-w-lg" ref={searchRef}>
      <div className="relative flex items-center w-full outline-none border border-[#343434] rounded-full">
        <input
          type="text"
          className="bg-[#121212] text-white rounded-full px-4 py-2 w-full outline-none border border-transparent focus:border-[#343434] transition duration-200" // เปลี่ยนสีเส้นขอบเมื่อมีการโฟกัส
          placeholder="ค้นหา" // เปลี่ยน placeholder เป็นภาษาไทย
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)} // เรียกใช้ handleSearch ทุกครั้งที่พิมพ์
        />
        <div className="absolute right-0 h-full bg-[#222222] px-4 rounded-r-full flex items-center justify-center">
          <CiSearch className="text-white" size={24} />{' '}
        </div>
      </div>

      {/* แสดงผลลัพธ์การค้นหาจาก API */}
      {searchResults.length > 0 && (
        <div className="absolute left-0 top-full mt-1 bg-[#222222] text-white shadow-lg w-full z-10 rounded-lg border border-[#343434]">
          <ul className="max-h-60 overflow-y-auto p-2">
            {searchResults.map((user) => (
              <li
                key={user.id}
                className="flex items-center p-2 hover:bg-gray-700 cursor-pointer"
                onClick={() => router.push(`/author?author=${user.username}`)} // เพิ่มฟังก์ชันสำหรับการคลิกผลลัพธ์
              >
                <CiSearch className="mr-2" />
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
