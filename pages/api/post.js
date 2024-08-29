// pages/api/posts.js
import pool from '../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query('SELECT * FROM posts');
      res.status(200).json(rows);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch posts' });
    }
  } else if (req.method === 'POST') {
    const {
      title,
      content,
      author,
      post_date,
      category,
      tags,
      views,
      status,
      image_url,
    } = req.body;
    try {
      const [result] = await pool.query(
        'INSERT INTO posts (title, content, author, post_date, category, tags, views, status, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          title,
          content,
          author,
          post_date,
          category,
          tags,
          views,
          status,
          image_url,
        ]
      );
      res.status(201).json({ id: result.insertId });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create post' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
