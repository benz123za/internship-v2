import { Button } from 'flowbite-react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ProfileToggle from './components/profileToggle';
import SearchBar from './components/searchbar';
import { HiPlus } from 'react-icons/hi';
import Cookies from 'js-cookie';
import LoginModal from './components/loginModal';
import CommentModal from './components/commentModal';
import Loading from './components/loading';

const Home = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState({ all: [], following: [] });
  const [openModal, setOpenModal] = useState(false);
  const [openModalComment, setOpenModalComment] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('all');

  const toggleModal = () => setOpenModal(!openModal);
  const toggleModalComment = () => setOpenModalComment(!openModalComment);

  const handlePost = () => (!user ? setOpenModal(true) : router.push('./post'));

  const fetchPosts = async () => {
    setLoading(true);
    const endpoint =
      selectedTab === 'all' ? '/api/getPost' : '/api/getPostFollowing';
    const body = selectedTab === 'following' ? { email: user?.email } : null;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        ...(body && { body: JSON.stringify(body) }),
      });
      const result = await response.json();
      if (response.ok) {
        setPosts((prev) => ({ ...prev, [selectedTab]: result.data }));
      } else {
        console.error(`Error fetching ${selectedTab} posts:`, result.error);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      alert('An error occurred while fetching posts.');
    } finally {
      setTimeout(() => setLoading(false), 700);
    }
  };

  useEffect(() => {
    const cookieUser = Cookies.get('user');
    if (cookieUser) setUser(JSON.parse(cookieUser));
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [user, selectedTab]);

  const imagesToDisplay = posts[selectedTab];

  return (
    <div className="bg-[url('/image/paper_texture.jpg')] bg-cover bg-no-repeat min-h-screen font-kimchi">
      <div className="bg-black text-white flex justify-between items-center p-4 sticky top-0 z-10">
        <button
          onClick={() => router.push('./home')}
          className="mx-5 text-5xl font-bold"
        >
          ARTBANBAN
        </button>
        <SearchBar />
        <div className="flex items-center gap-3">
          <button className="bg-white w-10 h-10 rounded-full flex items-center justify-center">
            <HiPlus color="black" size={200} onClick={handlePost} />
          </button>
          {user ? (
            <ProfileToggle email={user.email} />
          ) : (
            <>
              <Button onClick={() => router.push('./login')}>Login</Button>
              <Button onClick={() => router.push('./register')}>
                Register
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex justify-center p-4">
        <button
          className={`mx-4 px-4 py-2 ${
            selectedTab === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-200'
          } rounded-md`}
          onClick={() => setSelectedTab('all')}
        >
          All Posts
        </button>
        {user && (
          <button
            className={`mx-4 px-4 py-2 ${
              selectedTab === 'following'
                ? 'bg-gray-800 text-white'
                : 'bg-gray-200'
            } rounded-md`}
            onClick={() => setSelectedTab('following')}
          >
            Following
          </button>
        )}
      </div>

      <div className="p-20">
        <div
          className="masonry-grid"
          style={{ columnCount: 4, columnGap: '16px' }} // เปลี่ยน columnCount เป็น 4
        >
          {imagesToDisplay.map((image, index) => (
            <div
              key={index}
              className="masonry-item"
              style={{ breakInside: 'avoid' }}
            >
              <button
                onClick={() => {
                  setSelectedImageIndex(index);
                  setOpenModalComment(true);
                }}
                className="w-full"
                style={{ background: 'none', border: 'none', padding: 0 }}
              >
                <img
                  src={image.image_url}
                  alt={image.alt}
                  className="w-full h-auto object-cover rounded-3xl mb-4 bg-[#f0f0f0]"
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      {openModal && <LoginModal isOpen={openModal} onClose={toggleModal} />}
      {loading && <Loading isLoading={loading} />}
      {openModalComment && (
        <CommentModal
          isOpen={openModalComment}
          onClose={toggleModalComment}
          image={imagesToDisplay[selectedImageIndex]}
          user={user}
        />
      )}
    </div>
  );
};

export default Home;
