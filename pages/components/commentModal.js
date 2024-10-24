import { useRouter } from 'next/router';
import React, { useState, useEffect } from 'react';
import { IoPaperPlaneSharp } from 'react-icons/io5';
import { handleFollow, fetchUserProfile } from '../../utils/api'; // import ฟังก์ชัน follow/unfollow และ fetchUserProfile
import Cookies from 'js-cookie';

const CommentModal = ({ isOpen, onClose, image, user }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [isFollowing, setIsFollowing] = useState(false); // เพิ่มสถานะติดตาม
  const router = useRouter(); // ใช้งาน router

  // ฟังก์ชันดึงข้อมูลคอมเมนต์
  const fetchComments = async () => {
    try {
      const response = await fetch('/api/getComments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          post_id: image?.id, // ใช้ post_id จากข้อมูล image
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setComments(data); // ตั้งค่าคอมเมนต์ที่ได้รับจาก API
      } else {
        console.error('Failed to fetch comments');
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  // ฟังก์ชันคำนวณเวลาที่ผ่านไป
  const getTimeDifference = (post_date) => {
    const postDateTime = new Date(post_date.seconds * 1000); // แปลง seconds เป็น milliseconds
    const currentDateTime = new Date();
    const timeDiff = currentDateTime - postDateTime; // คำนวณส่วนต่างของเวลาเป็น milliseconds

    const minutes = Math.floor(timeDiff / (1000 * 60)); // คำนวณเป็นนาที
    const hours = Math.floor(timeDiff / (1000 * 60 * 60)); // คำนวณเป็นชั่วโมง
    const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24)); // คำนวณเป็นวัน

    if (days > 0) return `${days} d ago`; // ถ้าเวลาผ่านไปมากกว่า 1 วัน
    if (hours > 0) return `${hours} h ago`; // ถ้าเวลาผ่านไปมากกว่า 1 ชั่วโมง
    if (minutes > 0) return `${minutes} m ago`; // ถ้าเวลาผ่านไปมากกว่า 1 นาที
    return 'Just now'; // ถ้าเวลาผ่านไปน้อยกว่า 1 นาที
  };

  // เช็คว่าผู้ใช้กำลังติดตาม author อยู่หรือไม่
  useEffect(() => {
    const checkIfFollowing = async () => {
      const cookieUser = Cookies.get('user');
      const parsedUser = cookieUser ? JSON.parse(cookieUser) : null;

      if (parsedUser?.username) {
        const userProfileData = await fetchUserProfile(parsedUser.username);

        // ตรวจสอบว่าผู้ใช้กำลังติดตามผู้เขียนอยู่หรือไม่
        if (userProfileData?.following?.includes(image?.author)) {
          setIsFollowing(true);
        } else {
          setIsFollowing(false);
        }
      }
    };

    if (isOpen && image?.author) {
      checkIfFollowing();
      fetchComments();
    }
  }, [isOpen, image]);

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
          console.log('Comment added successfully:', result);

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

  // ฟังก์ชันสำหรับกดติดตาม/เลิกติดตามผู้แต่ง
  const handleFollowClick = async () => {
    if (user && image?.author) {
      // ตรวจสอบว่าผู้ใช้ไม่ใช่ผู้เขียนตัวเอง
      if (user.username === image.author) {
        alert('คุณไม่สามารถติดตามตัวเองได้');
        return;
      }

      const success = await handleFollow(user.username, image.author);
      if (success) {
        setIsFollowing(!isFollowing); // สลับสถานะติดตาม
      }
    }
  };

  const handleAuthorClick = () => {
    // ส่งข้อมูล author ไปยังหน้า ../author ผ่าน query string
    router.push({
      pathname: '../author',
      query: { author: image?.author }, // ส่ง author ผ่าน query
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white min-w-2/3 h-3/4 flex rounded-lg">
          <div className="flex h-full w-full">
            <div className="bg-black w-1/2 h-full items-center flex justify-center ">
              <img
                src={image?.image_url}
                className="w-full h-auto max-h-full object-contain"
              />
            </div>
            <div className="bg-black w-1/2 h-full flex flex-col rounded-r-lg">
              <div className="flex justify-between items-center text-sm text-white p-4">
                <div className="flex items-center">
                  <div
                    className="ml-1 text-lg font-bold cursor-pointer"
                    onClick={handleAuthorClick} // เมื่อคลิก จะส่งไปหน้า ../author พร้อมส่ง author ไปด้วย
                  >
                    {image?.author}
                  </div>
                  <div className="ml-2 mt-1">
                    {getTimeDifference(image?.post_date)}
                  </div>
                  {/* ปุ่มติดตาม/เลิกติดตาม */}
                  {user?.username !== image?.author && !isFollowing && (
                    <button
                      onClick={handleFollowClick}
                      className="ml-2 text-sm rounded-lg mt-2 text-blue-500"
                    >
                      ติดตาม
                    </button>
                  )}
                </div>

                {/* ปุ่มปิด Modal */}
                <div className="flex space-x-2">
                  <button onClick={onClose} className="text-white">
                    ✕
                  </button>
                </div>
              </div>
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
              <div className="flex items-center p-4">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={handleCommentChange}
                  className="flex-1 p-2 rounded-lg border border-gray-300 mr-2"
                />
                <button
                  onClick={handleAddComment}
                  className="bg-white text-black rounded-full w-8 font-bold h-8 flex items-center justify-center"
                >
                  <IoPaperPlaneSharp />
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
