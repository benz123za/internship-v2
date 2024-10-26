import { db } from '../../lib/db'; // Firestore instance
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore'; // Firestore methods

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });

  try {
    const userSnapshot = await getDocs(
      query(collection(db, 'users'), where('email', '==', email))
    );

    if (userSnapshot.empty) {
      return res.status(404).json({ error: 'User not found' });
    }

    const following = userSnapshot.docs[0].data().following || [];
    if (!following.length) {
      return res
        .status(200)
        .json({ ok: true, message: 'No following posts found', data: [] });
    }

    const postsSnapshot = await getDocs(
      query(
        collection(db, 'posts'),
        where('author', 'in', following),
        orderBy('post_date', 'desc')
      )
    );

    const posts = postsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    return res
      .status(200)
      .json({
        ok: true,
        message: 'Fetched following posts successfully',
        data: posts,
      });
  } catch (error) {
    console.error('Error fetching following posts:', error);
    return res.status(500).json({ error: 'Error fetching following posts' });
  }
}
