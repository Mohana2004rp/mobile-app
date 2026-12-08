import { Badge, QuizAttempt, UserBadge, UserRoadmapProgress, UserSkillRating } from '../models/index.js';

export async function evaluateAndAwardBadges(userId, readinessPct = 0) {
  const newlyAwarded = [];

  const awardIfNotOwned = async (badgeId) => {
    const exists = await UserBadge.findOne({ user_id: userId, badge_id: badgeId }).lean();
    if (!exists) {
      await UserBadge.create({ user_id: userId, badge_id: badgeId });
      const badge = await Badge.findById(badgeId).lean();
      if (badge) newlyAwarded.push({ ...badge, id: badge._id });
    }
  };

  const ratedCount = await UserSkillRating.countDocuments({ user_id: userId, rating: { $gt: 0 } });
  if (ratedCount >= 3) await awardIfNotOwned('badge-assessor');

  if (readinessPct >= 50) await awardIfNotOwned('badge-halfway');

  const completedTopics = await UserRoadmapProgress.countDocuments({
    user_id: userId,
    completed: true,
  });
  if (completedTopics >= 1) await awardIfNotOwned('badge-roadmap-starter');
  if (completedTopics >= 7) await awardIfNotOwned('badge-roadmap-finisher');

  const bestQuizDoc = await QuizAttempt.findOne({ user_id: userId })
    .sort({ percentage: -1 })
    .select('percentage')
    .lean();
  if ((bestQuizDoc?.percentage || 0) >= 80) await awardIfNotOwned('badge-quiz-master');

  return newlyAwarded;
}
