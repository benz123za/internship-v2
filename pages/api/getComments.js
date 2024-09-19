import pool from '../../lib/db';

export default async function handler(req, res) {
  if (req.method === 'POST') {
    // ดึง post_id จาก body ของคำขอ
    const { post_id } = req.body;

    if (!post_id) {
      return res.status(400).json({ error: 'Please provide post_id.' });
    }

    try {
      // คำสั่ง SQL เพื่อดึงคอมเมนต์ที่ตรงกับ post_id
      const [comments] = await pool.query(
        'SELECT * FROM comments WHERE post_id = ? ORDER BY timestamp DESC',
        [post_id]
      );

      return res.status(200).json(comments);
    } catch (error) {
      console.error('Database error:', error);
      return res.status(500).json({ error: 'Failed to fetch comments' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
