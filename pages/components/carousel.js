import React, { useState } from 'react';

const Carousel = () => {
  // State to store the current image index
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(false);

  // Array of images for the carousel
  const images = [
    'https://letsenhance.io/static/8f5e523ee6b2479e26ecc91b9c25261e/1015f/MainAfter.jpg',
    'https://gratisography.com/wp-content/uploads/2024/03/gratisography-funflower-800x525.jpg',
    'https://gratisography.com/wp-content/uploads/2024/01/gratisography-cyber-kitty-800x525.jpg',
  ];

  // Function to handle previous button click
  const handlePrevClick = () => {
    setFade(true);
    setTimeout(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === 0 ? images.length - 1 : prevIndex - 1
      );
      setFade(false);
    }, 300); // Duration of the fade-out effect
  };

  // Function to handle next button click
  const handleNextClick = () => {
    setFade(true);
    setTimeout(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
      setFade(false);
    }, 300); // Duration of the fade-out effect
  };

  return (
    <div className="flex justify-center items-center">
      <div id="animation-carousel" className="relative flex items-center">
        <button
          type="button"
          className="text-3xl text-black mr-2"
          onClick={handlePrevClick}
        >
          <svg
            width="50"
            height="50"
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polygon points="80,10 20,50 80,90" fill="#1c1c1c" />
          </svg>
        </button>

        <div className="relative p-4 bg-[#1c1c1c] border-4 border-[#1c1c1c] w-[800px] h-[440px] flex justify-center items-center">
          <img
            src={images[currentIndex]}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              fade ? 'opacity-0' : 'opacity-100'
            }`}
            alt={`Slide ${currentIndex + 1}`}
          />
        </div>

        <button
          type="button"
          className="text-3xl text-black ml-2"
          onClick={handleNextClick}
        >
          <svg
            width="50"
            height="50"
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
          >
            <polygon points="20,10 80,50 20,90" fill="#1c1c1c" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Carousel;
