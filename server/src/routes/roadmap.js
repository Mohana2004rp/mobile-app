import { Router } from 'express';
import { User, RoadmapTopic, UserRoadmapProgress } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { evaluateAndAwardBadges } from '../services/badgeService.js';

const router = Router();

router.get('/:trackId', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { trackId } = req.params;

    const [rawTopics, progressDocs] = await Promise.all([
      RoadmapTopic.find({ track_id: trackId }).sort({ step_number: 1 }).lean(),
      UserRoadmapProgress.find({ user_id: userId, track_id: trackId }).lean(),
    ]);

    const progressMap = new Map(progressDocs.map((p) => [p.topic_id, p]));
    const topics = rawTopics.map((t) => {
      const p = progressMap.get(t._id);
      return {
        ...t,
        id: t._id,
        completed: Boolean(p?.completed),
        completed_at: p?.completed_at || null,
      };
    });

    const completedCount = topics.filter((t) => t.completed).length;
    const totalCount = topics.length;
    const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    res.json({
      topics,
      completedCount,
      totalCount,
      progressPct,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:topicId/toggle', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { topicId } = req.params;

    const topic = await RoadmapTopic.findById(topicId).lean();
    if (!topic) return res.status(404).json({ error: 'Roadmap topic not found.' });

    const existing = await UserRoadmapProgress.findOne({ user_id: userId, topic_id: topicId });
    const nextCompleted = !(existing && existing.completed);

    await UserRoadmapProgress.findOneAndUpdate(
      { user_id: userId, topic_id: topicId },
      {
        $set: {
          user_id: userId,
          topic_id: topicId,
          track_id: topic.track_id,
          completed: nextCompleted,
          completed_at: nextCompleted ? new Date() : null,
        },
      },
      { upsert: true, new: true }
    );

    if (nextCompleted) {
      await User.findByIdAndUpdate(userId, { $inc: { xp: 40 } });
    }

    const newlyAwardedBadges = await evaluateAndAwardBadges(userId, 0);
    res.json({ topicId, completed: nextCompleted, newlyAwardedBadges });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
