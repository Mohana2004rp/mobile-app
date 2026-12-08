import { Router } from 'express';
import {
  User,
  Skill,
  UserSkillRating,
  RoadmapTopic,
  UserRoadmapProgress,
  QuizAttempt,
} from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { runPythonReadinessEngine } from '../services/pythonBridge.js';
import { evaluateAndAwardBadges } from '../services/badgeService.js';

const router = Router();

async function getTrackSkillsAndAnalytics(userId, trackId) {
  const [rawSkills, ratingDocs, topicsCount, completedCount, quizDocs] = await Promise.all([
    Skill.find({ track_id: trackId }).sort({ sort_order: 1 }).lean(),
    UserSkillRating.find({ user_id: userId, track_id: trackId }).lean(),
    RoadmapTopic.countDocuments({ track_id: trackId }),
    UserRoadmapProgress.countDocuments({ user_id: userId, track_id: trackId, completed: true }),
    QuizAttempt.find({ user_id: userId, track_id: trackId }).lean(),
  ]);

  const ratingMap = new Map(ratingDocs.map((r) => [r.skill_id, r.rating]));
  const skills = rawSkills.map((s) => ({
    ...s,
    id: s._id,
    rating: ratingMap.get(s._id) || 0,
  }));

  const quizAvg = quizDocs.length
    ? quizDocs.reduce((acc, q) => acc + q.percentage, 0) / quizDocs.length
    : 0;

  const analytics = await runPythonReadinessEngine({
    skills,
    topics_total: topicsCount || 7,
    topics_completed: completedCount,
    quiz_avg: quizAvg,
  });

  return { skills, analytics };
}

router.get('/:trackId', requireAuth, async (req, res) => {
  try {
    const data = await getTrackSkillsAndAnalytics(req.user.userId, req.params.trackId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:trackId/rate', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { trackId } = req.params;
    const { ratings } = req.body || {};

    if (!Array.isArray(ratings)) {
      return res.status(400).json({ error: 'ratings array is required.' });
    }

    const ops = ratings.map((item) => {
      const val = Math.max(0, Math.min(5, Number(item.rating || 0)));
      return {
        updateOne: {
          filter: { user_id: userId, skill_id: item.skillId },
          update: { $set: { user_id: userId, skill_id: item.skillId, track_id: trackId, rating: val } },
          upsert: true,
        },
      };
    });

    if (ops.length) {
      await UserSkillRating.bulkWrite(ops);
    }

    await User.findByIdAndUpdate(userId, { $inc: { xp: 25 } });

    const { skills, analytics } = await getTrackSkillsAndAnalytics(userId, trackId);
    const newlyAwardedBadges = await evaluateAndAwardBadges(userId, analytics.readiness_pct);

    res.json({ skills, analytics, newlyAwardedBadges });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
