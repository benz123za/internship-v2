/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/uploads/:path*', // เส้นทางที่จะถูกจับโดย Next.js เช่น /uploads/image.jpg
        destination: '/public/uploads/:path*', // ที่อยู่ที่แท้จริงของไฟล์ในโฟลเดอร์ public
      },
    ];
  },
};

export default nextConfig;
