import { Router } from 'express';
import { User, Resource } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).lean();
    const bookmarks = new Set(user?.bookmarked_resources || []);
    const { trackId } = req.query;

    const filter = trackId ? { track_id: String(trackId) } : {};
    const rows = await Resource.find(filter).sort({ track_id: 1, title: 1 }).lean();

    res.json({
      resources: rows.map((r) => ({
        ...r,
        id: r._id,
        bookmarked: bookmarks.has(r._id),
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:resourceId/bookmark', requireAuth, async (req, res) => {
  try {
    const { resourceId } = req.params;
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const exists = user.bookmarked_resources.includes(resourceId);
    if (exists) {
      user.bookmarked_resources = user.bookmarked_resources.filter((id) => id !== resourceId);
    } else {
      user.bookmarked_resources.push(resourceId);
    }
    await user.save();

    res.json({ bookmarked: !exists });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
