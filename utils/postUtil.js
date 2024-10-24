import Cookies from 'js-cookie';

export const getUserFromCookies = () => {
  const cookieUser = Cookies.get('user');
  return cookieUser ? JSON.parse(cookieUser) : null;
};

export const handleFileSelection = (e, setFile, setUploadedImageUrl) => {
  const selectedFile = e.target.files[0];
  setFile(selectedFile);
  if (selectedFile) {
    const previewUrl = URL.createObjectURL(selectedFile);
    setUploadedImageUrl(previewUrl);
  }
};

export const handleDrop = (e, setFile, setUploadedImageUrl) => {
  e.preventDefault();
  const selectedFile = e.dataTransfer.files[0];
  if (selectedFile) {
    setFile(selectedFile);
    const previewUrl = URL.createObjectURL(selectedFile);
    setUploadedImageUrl(previewUrl);
  }
};

export const handleTagInput = (e, tagInput, tags, setTags, setTagInput) => {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault();
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setTagInput('');
    }
  }
};

export const removeTag = (tagToRemove, tags, setTags) => {
  setTags(tags.filter((tag) => tag !== tagToRemove));
};

export const handleSubmit = async (
  event,
  file,
  title,
  description,
  username,
  tags,
  router,
  setErrorMessage
) => {
  event.preventDefault();
  setErrorMessage('');

  if (!file) {
    setErrorMessage('กรุณาเลือกไฟล์ก่อนโพสต์');
    return;
  }

  const formData = new FormData();
  formData.append('image', file);

  try {
    const uploadResponse = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (uploadResponse.ok) {
      const responseData = await uploadResponse.json();
      const imageUrl = responseData.filePath;

      const postResponse = await fetch('/api/post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          content: description,
          author: username,
          category: 'Art',
          tags,
          views: 0,
          status: 'published',
          image_url: imageUrl,
        }),
      });

      if (postResponse.ok) {
        router.push('/home');
      } else {
        setErrorMessage('เกิดข้อผิดพลาดในการโพสต์ข้อมูล');
      }
    } else {
      setErrorMessage('เกิดข้อผิดพลาดในการอัปโหลดภาพ');
    }
  } catch (error) {
    setErrorMessage('เกิดข้อผิดพลาดในการอัปโหลดภาพ');
  }
};
