import { Router } from 'express';
import {
  User,
  CareerTrack,
  Skill,
  UserSkillRating,
  RoadmapTopic,
  UserRoadmapProgress,
  Badge,
  UserBadge,
  QuizAttempt,
} from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { runPythonReadinessEngine } from '../services/pythonBridge.js';

const router = Router();

router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    if (!user.enrolled_tracks?.length) {
      user.enrolled_tracks = ['cyber-security-analyst', 'data-analyst', 'software-developer'];
      await user.save();
    }

    const allTracks = await CareerTrack.find({ _id: { $in: user.enrolled_tracks } }).lean();
    const trackMap = new Map(allTracks.map((t) => [t._id, { ...t, id: t._id }]));
    const enrolledTracks = user.enrolled_tracks
      .map((id) => trackMap.get(id))
      .filter(Boolean);

    const activeTrack =
      enrolledTracks.find((t) => t.id === user.active_track_id) || enrolledTracks[0];
    const activeIndex = Math.max(
      0,
      enrolledTracks.findIndex((t) => t.id === activeTrack?.id)
    );

    const [
      rawSkills,
      ratingDocs,
      rawTopics,
      progressDocs,
      trackQuizDocs,
      allBadges,
      userBadges,
      recentAttempts,
    ] = await Promise.all([
      Skill.find({ track_id: activeTrack.id }).sort({ sort_order: 1 }).lean(),
      UserSkillRating.find({ user_id: userId, track_id: activeTrack.id }).lean(),
      RoadmapTopic.find({ track_id: activeTrack.id }).sort({ step_number: 1 }).lean(),
      UserRoadmapProgress.find({ user_id: userId, track_id: activeTrack.id }).lean(),
      QuizAttempt.find({ user_id: userId, track_id: activeTrack.id }).lean(),
      Badge.find().lean(),
      UserBadge.find({ user_id: userId }).lean(),
      QuizAttempt.find({ user_id: userId }).sort({ created_at: -1 }).limit(10).lean(),
    ]);

    const ratingMap = new Map(ratingDocs.map((r) => [r.skill_id, r.rating]));
    const skills = rawSkills.map((s) => ({
      ...s,
      id: s._id,
      rating: ratingMap.get(s._id) || 0,
    }));

    const completedTopicSet = new Set(
      progressDocs.filter((p) => p.completed).map((p) => p.topic_id)
    );
    const topics = rawTopics.map((t) => ({
      ...t,
      id: t._id,
      completed: completedTopicSet.has(t._id),
    }));

    const completedTopicsCount = topics.filter((t) => t.completed).length;
    const totalTopicsCount = topics.length;
    const overallLearningProgress =
      totalTopicsCount > 0 ? Math.round((completedTopicsCount / totalTopicsCount) * 100) : 0;

    const quizAvg = trackQuizDocs.length
      ? trackQuizDocs.reduce((acc, q) => acc + q.percentage, 0) / trackQuizDocs.length
      : 0;

    const analytics = await runPythonReadinessEngine({
      skills,
      topics_total: totalTopicsCount,
      topics_completed: completedTopicsCount,
      quiz_avg: quizAvg,
    });

    const earnedMap = new Map(userBadges.map((ub) => [ub.badge_id, ub.earned_at]));
    const badges = allBadges
      .map((b) => ({
        ...b,
        id: b._id,
        earned: earnedMap.has(b._id),
        earned_at: earnedMap.get(b._id) || null,
      }))
      .sort((a, b) => Number(b.earned) - Number(a.earned));

    const allTrackDocs = await CareerTrack.find().lean();
    const titleMap = new Map(allTrackDocs.map((t) => [t._id, t.title]));

    res.json({
      enrolledTracks,
      activeTrack,
      activeIndex: activeIndex + 1,
      totalEnrolled: enrolledTracks.length,
      readinessPct: analytics.readiness_pct,
      completedSkills: analytics.completed_skills,
      pendingSkills: analytics.pending_skills,
      badgesCount: badges.filter((b) => b.earned).length,
      overallLearningProgress,
      completedTopicsCount,
      totalTopicsCount,
      nextRecommendedTopic: topics.find((t) => !t.completed) || null,
      analytics,
      badges,
      quizAttempts: recentAttempts.map((qa) => ({
        ...qa,
        id: String(qa._id),
        track_title: titleMap.get(qa.track_id) || qa.track_id,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/reset', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    await Promise.all([
      UserSkillRating.deleteMany({ user_id: userId }),
      UserRoadmapProgress.deleteMany({ user_id: userId }),
      QuizAttempt.deleteMany({ user_id: userId }),
      UserBadge.deleteMany({ user_id: userId }),
      User.findByIdAndUpdate(userId, { $set: { xp: 0 } }),
    ]);
    res.json({ message: 'Progress reset to baseline.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
