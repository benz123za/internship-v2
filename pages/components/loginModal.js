import { useRouter } from 'next/router';
import React from 'react';

const LoginModal = ({ isOpen, onClose }) => {
  const router = useRouter();

  return (
    <div>
      {/* Modal */}
      {isOpen && (
        <div
          id="popup-modal"
          tabIndex="-1"
          className="fixed top-0 right-0 left-0 z-50 flex justify-center items-center w-full h-screen bg-black bg-opacity-50"
        >
          <div className="relative p-4 w-full max-w-md max-h-full">
            <div className="relative bg-white rounded-lg shadow dark:bg-gray-700">
              <button
                type="button"
                className="absolute top-3 right-2.5 text-gray-400 bg-transparent text-sm w-8 h-8 inline-flex justify-center items-center transform transition-transform duration-200 hover:scale-105"
                onClick={onClose}
              >
                <svg
                  className="w-3 h-3"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 14 14"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                  />
                </svg>
                <span className="sr-only">Close modal</span>
              </button>
              <div className="p-4 md:p-5 text-center">
                <h3 className="mb-5 text-lg font-normal text-black">
                  เพื่อโพสต์เนื้อหา คุณต้องเข้าสู่ระบบ
                </h3>
                <p className="mb-5 text-sm text-gray-400">
                  กรุณาเข้าสู่ระบบเพื่อดำเนินการต่อ
                </p>
                <button
                  type="button"
                  className="text-white bg-black font-medium rounded-lg text-sm inline-flex items-center px-5 py-2.5 text-center transform transition-transform duration-200 hover:scale-105"
                  onClick={() => {
                    router.push('./login');
                    onClose(); // ปิด modal หลังจากยืนยัน
                  }}
                >
                  เข้าสู่ระบบ
                </button>
                <button
                  type="button"
                  className="py-2.5 px-5 ms-3 text-sm font-medium text-gray-900 focus:outline-none bg-white rounded-lg border border-gray-200 transform transition-transform duration-200 hover:scale-105"
                  onClick={onClose}
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginModal;
