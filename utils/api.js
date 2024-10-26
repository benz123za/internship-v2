// ฟังก์ชันดึงข้อมูลผู้ใช้
export const fetchAuthorInfo = async (username) => {
  try {
    const response = await fetch('/api/getAuthorInfo', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username }),
    });

    const result = await response.json();
    if (response.ok) {
      return result.data[0] || {};
    } else {
      console.error('Error fetching author info:', result.error);
      return null;
    }
  } catch (error) {
    console.error('Error fetching author info:', error);
    return null;
  }
};

// ฟังก์ชันดึงข้อมูลโปรไฟล์ผู้ใช้
export const fetchUserProfile = async (value, type = 'username') => {
  const requestBody = { [type]: value }; // ใช้ type และ value ที่กำหนดในการสร้าง request body

  try {
    const response = await fetch('/api/getUserProfile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody), // ส่งค่า requestBody ตาม type ที่กำหนด
    });

    const result = await response.json();
    if (response.ok) {
      return result.data[0] || {};
    } else {
      console.error('Error fetching user profile:', result.error);
      return null;
    }
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

// ฟังก์ชันดึงโพสต์ของผู้ใช้
export const fetchAuthorPosts = async (username) => {
  try {
    const response = await fetch('/api/getAuthorPost', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ author: username }),
    });

    const result = await response.json();
    if (response.ok) {
      return result.data;
    } else {
      console.error('Error fetching posts:', result.error);
      return [];
    }
  } catch (error) {
    console.error('Error fetching posts:', error);
    return [];
  }
};

// ฟังก์ชันติดตาม/เลิกติดตาม
export const handleFollow = async (
  username,
  target,
  isFollowing,
  email = null
) => {
  try {
    const response = await fetch('/api/followAndUnfollow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // ส่ง email ถ้ามี, ถ้าไม่มีให้ส่ง username
        ...(email ? { email } : { username }),
        target,
        action: isFollowing ? 'unfollow' : 'follow',
      }),
    });

    const result = await response.json();
    if (response.ok) {
      return true; // Return success
    } else {
      console.error('Error handling follow/unfollow:', result.error);
      return false;
    }
  } catch (error) {
    console.error('Error handling follow/unfollow:', error);
    return false;
  }
};

export const fetchComments = async (postId) => {
  try {
    const response = await fetch('/api/getComments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ post_id: postId }),
    });

    if (response.ok) {
      return await response.json();
    } else {
      console.error('Failed to fetch comments');
      return [];
    }
  } catch (error) {
    console.error('Error fetching comments:', error);
    return [];
  }
};

export const toggleFavorite = async (username, postId) => {
  try {
    const response = await fetch('/api/toggleFavorite', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, postId }),
    });

    return response.ok;
  } catch (error) {
    console.error('Error while toggling favorite:', error);
    return false;
  }
};

export const addComment = async (postId, username, commentText) => {
  try {
    const response = await fetch('/api/comment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        post_id: postId,
        username,
        comment_text: commentText,
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('Error while adding comment:', error);
    return false;
  }
};
