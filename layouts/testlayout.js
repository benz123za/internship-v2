// components/Layout.js
'use client';
import React from 'react';

const Layout = (WrappedComponent) => (props) => {
  return (
    <>
      <div className="fixed top-0 w-full bg-white shadow-md z-10 flex justify-between p-4">
        <div>icon</div>
        <div>1</div>
        <div>1</div>
        <div>1</div>
      </div>

      <div className="content mt-16">
        {/* เพิ่ม margin-top เพื่อให้ content ไม่ชนกับ header */}
        <WrappedComponent {...props}></WrappedComponent>
      </div>
    </>
  );
};

export default Layout;
