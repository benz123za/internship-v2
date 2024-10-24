import React from 'react';

const Loading = ({ isLoading }) => {
  if (!isLoading) return null; // ถ้า isLoading เป็น false ให้ไม่แสดงอะไรเลย

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-75 z-50">
      {/* วงกลมหมุน */}
      <div className="w-16 h-16 border-4 border-gray-300 border-t-4 border-t-blue-500 rounded-full animate-spin"></div>
      {/* ข้อความ Loading */}
      <h2 className="text-white text-2xl mt-4">Loading...</h2>
    </div>
  );
};

export default Loading;
