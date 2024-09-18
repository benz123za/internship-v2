import pool from '../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    // Extracting necessary fields from the request body
    const { title, content, author, category, tags, views, status, image_url } =
      req.body;

    // Capture the current date and username (assuming username is provided in the request body)
    const post_date = new Date(); // Get the current date and time
    const username = req.body.username || 'Anonymous'; // Use 'Anonymous' if username is not provided

    try {
      const [result] = await pool.query(
        'INSERT INTO posts (title, content, author, post_date, category, tags, views, status, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          title,
          content,
          username, // Use the username instead of the author directly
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
