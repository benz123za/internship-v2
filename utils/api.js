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
  export const fetchUserProfile = async (username) => {
    try {
      const response = await fetch('/api/getUserProfile', {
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
  export const handleFollow = async (username, target) => {
    try {
      const response = await fetch('/api/followAndUnfollow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          target,
        }),
      });
  
      const result = await response.json();
      if (response.ok) {
        return true; // ส่งกลับว่าทำงานสำเร็จ
      } else {
        console.error('Error handling follow/unfollow:', result.error);
        return false;
      }
    } catch (error) {
      console.error('Error handling follow/unfollow:', error);
      return false;
    }
  };
  