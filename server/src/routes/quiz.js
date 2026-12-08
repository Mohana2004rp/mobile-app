import { Router } from 'express';
import { User, QuizQuestion, QuizAttempt } from '../models/index.js';
import { requireAuth } from '../middleware/auth.js';
import { evaluateAndAwardBadges } from '../services/badgeService.js';

const router = Router();

router.get('/:trackId', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { trackId } = req.params;

    const [rawQuestions, history] = await Promise.all([
      QuizQuestion.find({ track_id: trackId }).lean(),
      QuizAttempt.find({ user_id: userId, track_id: trackId })
        .sort({ created_at: -1 })
        .limit(5)
        .lean(),
    ]);

    const questions = rawQuestions.map((q) => ({
      id: q._id,
      track_id: q.track_id,
      question: q.question,
      options: q.options,
      difficulty: q.difficulty,
    }));

    res.json({
      questions,
      history: history.map((h) => ({ ...h, id: String(h._id) })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:trackId/submit', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { trackId } = req.params;
    const { answers } = req.body || {};

    const questions = await QuizQuestion.find({ track_id: trackId }).lean();
    if (!questions.length) {
      return res.status(404).json({ error: 'No quiz questions found for this track.' });
    }

    let score = 0;
    const review = questions.map((q) => {
      const userAnswer = answers?.[q._id];
      const isCorrect = Number(userAnswer) === q.correct_index;
      if (isCorrect) score++;
      return {
        id: q._id,
        question: q.question,
        options: q.options,
        selectedIndex: userAnswer ?? null,
        correctIndex: q.correct_index,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const total = questions.length;
    const percentage = Math.round((score / total) * 100);

    await QuizAttempt.create({
      user_id: userId,
      track_id: trackId,
      score,
      total,
      percentage,
    });

    await User.findByIdAndUpdate(userId, { $inc: { xp: score * 20 } });
    const newlyAwardedBadges = await evaluateAndAwardBadges(userId, 0);

    res.json({
      score,
      total,
      percentage,
      review,
      newlyAwardedBadges,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
