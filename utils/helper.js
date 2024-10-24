// utils/helpers.js

export const getTimeDifference = (postDate) => {
  const postDateTime = new Date(postDate.seconds * 1000);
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
