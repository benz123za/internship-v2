import pool from '../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { post_id, username, comment_text } = req.body;

    if (!post_id || !comment_text) {
      return res
        .status(400)
        .json({ error: 'Please provide post_id and comment_text.' });
    }

    try {
      const connection = await pool.getConnection();

      // ตรวจสอบว่า post_id มีอยู่ในตาราง posts หรือไม่
      const [posts] = await connection.query(
        'SELECT id FROM posts WHERE id = ?',
        [post_id]
      );
      if (posts.length === 0) {
        await connection.release();
        return res
          .status(400)
          .json({ error: 'The specified post_id does not exist.' });
      }

      // Insert comment into the 'comments' table
      const [result] = await connection.query(
        'INSERT INTO comments (post_id, username, comment_text, timestamp, likes) VALUES (?, ?, ?, NOW(), 0)',
        [post_id, username || 'Anonymous', comment_text]
      );

      await connection.release();
      return res.status(201).json({ id: result.insertId });
    } catch (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to create comment' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
