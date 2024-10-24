import { useRouter } from 'next/router';
import React, { useState, useEffect } from 'react';
import { FaArrowUp } from 'react-icons/fa';
import Cookies from 'js-cookie';
import { FaBookmark } from 'react-icons/fa6';
import { FaRegBookmark } from 'react-icons/fa';
import { handleFollow } from '../../utils/api';

const CommentModal = ({ isOpen, onClose, image, user }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [authorInfo, setAuthorInfo] = useState(null);
  const router = useRouter();
  // console.log(image)
  console.log(authorInfo);
  useEffect(() => {
    if (isOpen && image?.author) {
      fetchAuthorInfo(image.author); // เรียกใช้ฟังก์ชันเพื่อดึงข้อมูลของผู้เขียน
      fetchComments();
    }
  }, [isOpen, image]);

  const fetchAuthorInfo = async (authorUsername) => {
    try {
      const response = await fetch('/api/getAuthorInfo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: authorUsername }),
      });

      if (response.ok) {
        const data = await response.json();
        setAuthorInfo(data.data[0]);
        // ทำบางอย่างกับข้อมูลที่ได้ เช่น แสดงข้อมูลผู้เขียน
        console.log('Author Info:', data);
      } else {
        console.error('Failed to fetch author info');
      }
    } catch (error) {
      console.error('Error fetching author info:', error);
    }
  };

  const fetchUserProfile = async (username) => {
    try {
      const response = await fetch('/api/getUserProfile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username }),
      });

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data.data[0]);
      } else {
        console.error('Failed to fetch user profile');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch('/api/getComments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ post_id: image?.id }),
      });

      if (response.ok) {
        const data = await response.json();
        setComments(data);
      } else {
        console.error('Failed to fetch comments');
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const getTimeDifference = (post_date) => {
    const postDateTime = new Date(post_date.seconds * 1000);
    const currentDateTime = new Date();
    const timeDiff = currentDateTime - postDateTime;

    const minutes = Math.floor(timeDiff / (1000 * 60));
    const hours = Math.floor(timeDiff / (1000 * 60 * 60));
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));

    if (days > 0) return `${days} d ago`;
    if (hours > 0) return `${hours} h ago`;
    if (minutes > 0) return `${minutes} m ago`;
    return 'Just now';
  };

  useEffect(() => {
    const checkIfFollowingAndFavorite = async () => {
      const cookieUser = Cookies.get('user');
      const parsedUser = cookieUser ? JSON.parse(cookieUser) : null;

      if (parsedUser?.username) {
        await fetchUserProfile(parsedUser.username);

        if (userProfile?.following?.includes(image?.author)) {
          setIsFollowing(true);
        } else {
          setIsFollowing(false);
        }

        if (userProfile?.favorites?.includes(image?.id)) {
          setIsFavorite(true);
        } else {
          setIsFavorite(false);
        }
      }
    };

    if (isOpen && image?.author) {
      checkIfFollowingAndFavorite();
      fetchComments();
    }
  }, [isOpen, image, userProfile]);

  const handleCommentChange = (e) => {
    setNewComment(e.target.value);
  };

  const handleAddComment = async () => {
    if (newComment.trim() !== '') {
      try {
        const response = await fetch('/api/comment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            post_id: image?.id,
            username: user?.username || 'Anonymous',
            comment_text: newComment,
          }),
        });

        if (response.ok) {
          const result = await response.json();
          setComments([
            ...comments,
            {
              comment_text: newComment,
              username: user?.username || 'Anonymous',
            },
          ]);
          setNewComment('');
        } else {
          console.error('Failed to add comment');
        }
      } catch (error) {
        console.error('Error while adding comment:', error);
      }
    }
  };

  const handleFollowClick = async () => {
    if (user && image?.author) {
      if (user.username === image.author) {
        alert('คุณไม่สามารถติดตามตัวเองได้');
        return;
      }

      const success = await handleFollow(user.username, image.author);
      if (success) {
        setIsFollowing(!isFollowing);
      }
    }
  };

  const handleFavoriteClick = async () => {
    try {
      const response = await fetch('/api/toggleFavorite', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: user?.username,
          postId: image?.id,
        }),
      });

      if (response.ok) {
        setIsFavorite(!isFavorite);
      } else {
        console.error('Failed to toggle favorite');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleAuthorClick = () => {
    router.push({ pathname: '../author', query: { author: image?.author } });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white min-w-[600px] h-3/4 flex rounded-lg">
          <div className="flex h-full w-full">
            <div className="bg-black w-1/2 h-full items-center flex justify-center ">
              <img
                src={image?.image_url}
                className="min-w-[300px] w-full h-auto max-h-full object-contain"
                alt="Post Image" // เพิ่ม alt เพื่อการเข้าถึง
              />
            </div>
            <div className="bg-black w-1/2 h-full flex flex-col rounded-r-lg">
              <div className="flex justify-between items-center text-sm text-white p-4">
                <div className="flex items-center">
                  <div
                    className="ml-1 text-2xl font-bold cursor-pointer flex "
                    onClick={handleAuthorClick}
                  >
                    <img
                      className="w-12 h-12 rounded-full object-cover"
                      src={authorInfo?.profile_image}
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
                <div className="flex space-x-2">
                  <button onClick={onClose} className="text-white">
                    ✕
                  </button>
                </div>
              </div>
              <div className="text-white ml-5 text-xl">{image?.title}</div>
              <div className="text-white ml-5 text-lg">{image?.content}</div>
              <div className="flex-1 overflow-y-scroll p-4 scrollbar-hide">
                {comments.map((comment, index) => (
                  <div key={index} className="flex items-center mb-4">
                    <img
                      src="https://via.placeholder.com/30"
                      alt="avatar"
                      className="w-8 h-8 rounded-full mr-2"
                    />
                    <span className="text-white font-bold">
                      {comment.username}
                    </span>
                    <span className="text-white ml-2">
                      {comment.comment_text}
                    </span>
                  </div>
                ))}
              </div>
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CommentModal;
