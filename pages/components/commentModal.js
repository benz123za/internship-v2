import React, { useState, useEffect } from 'react';

const CommentModal = ({ isOpen, onClose, image, user }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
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
  console.log(comments);
  // เรียกใช้ API ดึงข้อมูลคอมเมนต์เมื่อเปิด Modal
  useEffect(() => {
    if (isOpen) {
      fetchComments();
    }
  }, [isOpen, image]);

  const handleCommentChange = (e) => {
    setNewComment(e.target.value);
  };

  const handleAddComment = async () => {
    if (newComment.trim() !== '') {
      try {
        // เรียกใช้งาน API เพื่อเพิ่มคอมเมนต์
        const response = await fetch('/api/comment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            post_id: image?.id, // ใช้ post_id จากข้อมูล image
            username: user?.username || 'Anonymous', // คุณสามารถเปลี่ยนเป็นชื่อผู้ใช้ที่เก็บไว้ได้
            comment_text: newComment,
          }),
        });

        if (response.ok) {
          // หากการส่งคอมเมนต์สำเร็จ
          const result = await response.json();
          console.log('Comment added successfully:', result);

          // อัปเดตคอมเมนต์ใน state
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

  if (!isOpen) return null; // ไม่แสดงผลถ้า isOpen เป็น false

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white min-w-2/3 h-3/4 flex rounded-lg">
          <div className="flex h-full w-full">
            <div className="bg-white w-1/2 h-full items-center flex justify-center rounded-lg">
              <img
                src={image?.image_url}
                className="w-full h-auto max-h-full object-contain"
              />
            </div>
            <div className="bg-black w-1/2 h-full flex flex-col rounded-r-lg">
              <div className="flex justify-between items-center text-sm text-white p-4">
                <span>10 m</span>
                <div className="flex space-x-2">
                  <button onClick={onClose} className="text-white">
                    ✕
                  </button>
                </div>
              </div>
              {/* รายการคอมเมนต์ */}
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
              {/* กล่องอินพุตและปุ่ม */}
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
                  ➤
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
