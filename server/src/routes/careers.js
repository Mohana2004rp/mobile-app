import { Router } from 'express';
import {
  User,
  CareerTrack,
  Skill,
  UserSkillRating,
  RoadmapTopic,
  UserRoadmapProgress,
  QuizAttempt,
} from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { runPythonReadinessEngine } from '../services/pythonBridge.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const allTracks = await CareerTrack.find().sort({ sort_order: 1 }).lean();
    const enrolledList = user.enrolled_tracks || [];

    const [ratingsDocs, progressDocs, quizDocs] = await Promise.all([
      UserSkillRating.find({ user_id: userId }).lean(),
      UserRoadmapProgress.find({ user_id: userId, completed: true }).lean(),
      QuizAttempt.find({ user_id: userId }).lean(),
    ]);

    const ratingMap = new Map(ratingsDocs.map((r) => [r.skill_id, r.rating]));
    const completedTopicSet = new Set(progressDocs.map((p) => p.topic_id));

    const tracksWithStats = await Promise.all(
      allTracks.map(async (track) => {
        const trackId = track._id;
        const rawSkills = await Skill.find({ track_id: trackId }).sort({ sort_order: 1 }).lean();
        const skills = rawSkills.map((s) => ({
          ...s,
          id: s._id,
          rating: ratingMap.get(s._id) || 0,
        }));

        const topics = await RoadmapTopic.find({ track_id: trackId }).lean();
        const completedCount = topics.filter((t) => completedTopicSet.has(t._id)).length;
        const trackQuizzes = quizDocs.filter((q) => q.track_id === trackId);
        const quizAvg = trackQuizzes.length
          ? trackQuizzes.reduce((acc, q) => acc + q.percentage, 0) / trackQuizzes.length
          : 0;

        const analytics = await runPythonReadinessEngine({
          skills,
          topics_total: topics.length || 7,
          topics_completed: completedCount,
          quiz_avg: quizAvg,
        });

        const enrolledIdx = enrolledList.indexOf(trackId);
        return {
          ...track,
          id: trackId,
          enrolled: enrolledIdx !== -1,
          enrolled_order: enrolledIdx !== -1 ? enrolledIdx + 1 : null,
          is_active: user.active_track_id === trackId,
          readiness_pct: analytics.readiness_pct,
          completed_skills: analytics.completed_skills,
          pending_skills: analytics.pending_skills,
          topics_total: topics.length,
          topics_completed: completedCount,
        };
      })
    );

    res.json({
      active_track_id: user.active_track_id,
      tracks: tracksWithStats,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/active', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { trackId } = req.body || {};
    const track = await CareerTrack.findById(trackId).lean();
    if (!track) return res.status(404).json({ error: 'Career track not found.' });

    const user = await User.findById(userId);
    if (!user.enrolled_tracks.includes(trackId)) {
      user.enrolled_tracks.push(trackId);
    }
    user.active_track_id = trackId;
    await user.save();

    res.json({ active_track_id: trackId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/enroll', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { trackId } = req.body || {};
    const track = await CareerTrack.findById(trackId).lean();
    if (!track) return res.status(404).json({ error: 'Career track not found.' });

    const user = await User.findById(userId);
    const exists = user.enrolled_tracks.includes(trackId);

    if (exists) {
      if (user.enrolled_tracks.length <= 1) {
        return res.status(400).json({ error: 'You must keep at least one active career track.' });
      }
      user.enrolled_tracks = user.enrolled_tracks.filter((id) => id !== trackId);
      if (user.active_track_id === trackId) {
        user.active_track_id = user.enrolled_tracks[0];
      }
      await user.save();
      return res.json({ enrolled: false, trackId });
    }

    user.enrolled_tracks.push(trackId);
    await user.save();
    res.json({ enrolled: true, trackId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/compare', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { left = 'software-developer', right = 'data-analyst' } = req.query;

    const getTrackComparison = async (trackId) => {
      const track = await CareerTrack.findById(trackId).lean();
      if (!track) return null;

      const [rawSkills, ratingDocs, topics, progressDocs] = await Promise.all([
        Skill.find({ track_id: trackId }).sort({ sort_order: 1 }).lean(),
        UserSkillRating.find({ user_id: userId, track_id: trackId }).lean(),
        RoadmapTopic.find({ track_id: trackId }).lean(),
        UserRoadmapProgress.find({ user_id: userId, track_id: trackId, completed: true }).lean(),
      ]);

      const ratingMap = new Map(ratingDocs.map((r) => [r.skill_id, r.rating]));
      const skills = rawSkills.map((s) => ({
        ...s,
        id: s._id,
        rating: ratingMap.get(s._id) || 0,
      }));

      const analytics = await runPythonReadinessEngine({
        skills,
        topics_total: topics.length || 7,
        topics_completed: progressDocs.length,
        quiz_avg: 0,
      });

      return { track: { ...track, id: track._id }, skills, analytics };
    };

    const [leftData, rightData] = await Promise.all([
      getTrackComparison(String(left)),
      getTrackComparison(String(right)),
    ]);

    res.json({ left: leftData, right: rightData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
