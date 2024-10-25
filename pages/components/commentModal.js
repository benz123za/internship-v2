import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FaArrowUp, FaBookmark, FaRegBookmark } from 'react-icons/fa';
import Cookies from 'js-cookie';
import {
  fetchAuthorInfo,
  fetchUserProfile,
  fetchComments,
  handleFollow,
  toggleFavorite,
  addComment,
} from '../../utils/api';
import { getTimeDifference } from '../../utils/helper';
import Loading from './loading';
import LoginModal from './loginModal';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/db';
const CommentModal = ({ isOpen, onClose, image, user }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [authorInfo, setAuthorInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  // console.log(user);
  const router = useRouter();
  // console.log(userProfile);
  const toggleModal = () => {
    setOpenModal(!openModal);
  };
  console.log(user);
  useEffect(() => {
    if (isOpen && image?.author) {
      fetchAuthorInfo(image.author).then((data) => setAuthorInfo(data));
      fetchComments(image.id).then((data) => setComments(data));
    }
  }, [isOpen, image]);

  useEffect(() => {
    const checkIfFollowingAndFavorite = async () => {
      const cookieUser = Cookies.get('user');
      const parsedUser = cookieUser ? JSON.parse(cookieUser) : null;

      if (parsedUser) {
        // ใช้ email แทน username หากมี user.id
        const identifier = parsedUser.id
          ? parsedUser.email
          : parsedUser.username;
        const identifierType = parsedUser.id ? 'email' : 'username';

        const profile = await fetchUserProfile(identifier, identifierType);
        setUserProfile(profile);

        if (profile?.following?.includes(image?.author)) {
          setIsFollowing(true);
        } else {
          setIsFollowing(false);
        }

        if (profile?.favorites?.includes(image?.id)) {
          setIsFavorite(true);
        } else {
          setIsFavorite(false);
        }
      }
    };

    if (isOpen && image?.author) {
      checkIfFollowingAndFavorite();
      fetchComments(image.id);
    }
  }, [isOpen, image]);

  const handleCommentChange = (e) => setNewComment(e.target.value);
  console.log(user);
  const handleAddComment = async () => {
    if (!userProfile) {
      setOpenModal(true);
      return; // ป้องกันไม่ให้สามารถคอมเมนต์ได้หากไม่ได้ล็อกอิน
    }

    if (newComment.trim() !== '') {
      let author = user?.username || 'Anonymous'; // ค่า default
      let profileImage =
        user?.profile_image || 'https://via.placeholder.com/30'; // ใช้รูปภาพโปรไฟล์หรือค่าเริ่มต้น

      // ตรวจสอบว่ามี user.id หรือไม่ ถ้ามีให้ใช้ email หา username
      if (user?.id) {
        try {
          // Query หา username จาก Firestore โดยใช้ email
          const q = query(
            collection(db, 'users'),
            where('email', '==', user.email)
          );
          const querySnapshot = await getDocs(q);

          if (!querySnapshot.empty) {
            querySnapshot.forEach((doc) => {
              const userData = doc.data();
              author = userData.username; // ดึง username จาก Firestore
              profileImage = userData.profile_image || profileImage; // ใช้ profile_image ถ้ามีจาก Firestore
            });
          } else {
            console.error('ไม่พบผู้ใช้ที่มีอีเมลนี้');
          }
        } catch (error) {
          console.error('เกิดข้อผิดพลาดในการดึงข้อมูลจาก Firestore:', error);
        }
      }

      // เพิ่มคอมเมนต์
      const success = await addComment(
        image?.id,
        author, // ส่ง username ที่ได้จาก Firestore หรือค่า fallback
        newComment
      );

      if (success) {
        setComments([
          ...comments,
          {
            comment_text: newComment,
            userInfo: {
              username: author,
              profile_image: profileImage, // เพิ่มรูปโปรไฟล์ในคอมเมนต์ใหม่
            },
          },
        ]);
        setNewComment(''); // ล้างช่องคอมเมนต์หลังจากเพิ่มสำเร็จ
      }
    }
  };

  const handleFollowClick = async () => {
    if (user && image?.author && user.username !== image.author) {
      const success = await handleFollow(
        user.id ? null : user.username, // ถ้ามี user.id ไม่ต้องส่ง username
        image.author,
        isFollowing,
        user.id ? user.email : null // ส่ง email ถ้ามี user.id
      );
      if (success) {
        setIsFollowing(!isFollowing);
      }
    } else {
      alert('คุณไม่สามารถติดตามตัวเองได้');
    }
  };

  const handleFavoriteClick = async () => {
    setLoading(true);
    const success = await toggleFavorite(user?.username, image?.id);
    if (success) {
      setIsFavorite(!isFavorite);
      setLoading(false);
    }
  };

  const handleAuthorClick = () =>
    router.push({ pathname: '../author', query: { author: image?.author } });

  // Function to handle closing the modal and resetting the comment
  const handleClose = () => {
    setNewComment(''); // ล้างค่า newComment
    setComments([]); // ล้างค่า comments
    onClose(); // เรียก onClose เพื่อปิด modal
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white min-w-[600px] h-3/4 flex rounded-lg relative">
          <div className="flex h-full w-full">
            {/* รูปภาพ และกำหนดให้ความสูงของรูปภาพเต็ม 100% */}
            <div className="bg-black w-1/2 h-full flex items-center justify-center rounded-l-lg">
              <img
                src={image?.image_url}
                className="min-w-[300px] w-full h-full max-h-full object-contain"
                alt="Post Image"
              />
            </div>

            {/* ส่วนคอมเมนต์ */}
            <div className="bg-white w-1/2 h-full flex flex-col rounded-r-lg relative">
              {/* ปุ่มปิด (กากบาท) ที่อยู่ขวาบน */}
              <button
                onClick={handleClose}
                className="absolute top-2 right-4 text-black text-lg"
              >
                ✕
              </button>

              {/* ส่วนหัวของคอมเมนต์ */}
              <div className="flex justify-between items-center text-sm text-black p-4">
                <div className="flex items-center">
                  <div
                    className="ml-1 text-2xl font-bold cursor-pointer flex"
                    onClick={handleAuthorClick}
                  >
                    <img
                      className="w-12 h-12 rounded-full border-gray-300 border-2 object-cover"
                      src={
                        authorInfo?.profile_image ||
                        'https://static.vecteezy.com/system/resources/thumbnails/020/911/730/small_2x/profile-icon-avatar-icon-user-icon-person-icon-free-png.png'
                      }
                      alt="Author Profile"
                    />
                    <div className="flex items-center">
                      <div className="pl-2">{image?.author}</div>
                    </div>
                  </div>
                  <div className="ml-2 text-sm mt-2">
                    {getTimeDifference(image?.post_date)}
                  </div>
                  {user?.username !== image?.author && !isFollowing && (
                    <button
                      onClick={handleFollowClick}
                      className="ml-2 text-sm rounded-lg mt-2 text-blue-500"
                    >
                      ติดตาม
                    </button>
                  )}
                </div>
              </div>

              {/* ชื่อและเนื้อหาของภาพ */}
              <div className="text-black ml-5 text-xl">{image?.title}</div>
              <div className="text-black ml-5 text-lg">{image?.content}</div>

              {/* คอมเมนต์ */}
              <div className="flex-1 overflow-y-scroll p-4 scrollbar-hide">
                {comments.map((comment, index) => (
                  <div key={index} className="flex items-center mb-4">
                    <img
                      src={
                        comment?.userInfo?.profile_image ||
                        'https://via.placeholder.com/30' ||
                        newComment?.userInfo?.profile_image
                      }
                      alt="avatar"
                      className="w-8 h-8 rounded-full mr-2"
                    />

                    <span className="text-black font-bold">
                      {comment?.userInfo?.username}
                    </span>
                    <span className="text-black ml-2">
                      {comment.comment_text}
                    </span>
                  </div>
                ))}
              </div>

              {/* Input และปุ่มเพิ่มคอมเมนต์ */}
              <div className="flex items-center p-4 h-18">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={handleCommentChange}
                  className="flex-1 p-2 rounded-lg border border-gray-300 mr-2 h-full"
                />
                <button
                  onClick={handleFavoriteClick}
                  className="flex bg-white w-10 h-10 rounded-full justify-center items-center mr-2"
                >
                  {isFavorite ? (
                    <FaBookmark color="black" size={20} />
                  ) : (
                    <FaRegBookmark color="black" size={20} />
                  )}
                </button>
                <button
                  onClick={handleAddComment}
                  className="bg-white text-black rounded-full w-10 h-10 flex items-center justify-center"
                >
                  <FaArrowUp size={22} />
                </button>
                <Loading isLoading={loading} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <LoginModal isOpen={openModal} onClose={toggleModal} />
    </>
  );
};

export default CommentModal;
