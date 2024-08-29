import { useEffect, useState } from 'react';
import Layout from '@/layouts/testlayout';
import { useRouter } from 'next/router';
import { Card, Button } from 'flowbite-react';

const Home = () => {
  const router = useRouter();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch('/api/post'); // ตรวจสอบชื่อ API ว่าตรงกับในไฟล์ posts.js หรือไม่
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.json();
        setPosts(data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(error);
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  return (
    <>
      <img
        src="https://static.wixstatic.com/media/2e2a49_db29dbd54f594c648ec3807b118e6718~mv2.jpg/v1/fill/w_1891,h_1005,al_c,q_85,usm_0.66_1.00_0.01,enc_auto/2e2a49_db29dbd54f594c648ec3807b118e6718~mv2.jpg"
        className="h-2/6 w-full object-cover"
        alt="Banner"
      />

      <div className="p-4">
        {loading && <p>Loading...</p>}
        {error && <p>Error: {error.message}</p>}
        {posts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.map((post) => (
              <Card key={post.post_id} className="w-full max-w-sm mx-auto">
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="object-cover h-48 w-full rounded-t-md"
                />
                <div className="p-4">
                  <h3 className="text-xl font-semibold mb-2">{post.title}</h3>
                  <p className="text-gray-600 mb-4">{post.content}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">{post.author}</span>
                    <Button>Read More</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Layout(Home);
