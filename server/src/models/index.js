import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    degree: { type: String, default: 'MCA', trim: true },
    college: { type: String, default: 'RVS College of Arts and Science', trim: true },
    bio: { type: String, default: 'Building skills for a personalized tech career roadmap.' },
    streak_days: { type: Number, default: 5 },
    xp: { type: Number, default: 0 },
    active_track_id: { type: String, default: 'software-developer' },
    enrolled_tracks: {
      type: [String],
      default: ['cyber-security-analyst', 'data-analyst', 'software-developer'],
    },
    bookmarked_resources: { type: [String], default: [] },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

const careerTrackSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  short_title: { type: String, required: true },
  icon: { type: String, required: true },
  accent_color: { type: String, required: true },
  description: { type: String, required: true },
  avg_salary: { type: String, required: true },
  demand_level: { type: String, required: true },
  learning_curve: { type: String, required: true },
  overview: { type: String, required: true },
  sort_order: { type: Number, default: 0 },
});

const skillSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  track_id: { type: String, required: true, index: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  target_level: { type: Number, default: 4 },
  weight: { type: Number, default: 1.0 },
  description: { type: String, required: true },
  sort_order: { type: Number, default: 0 },
});

const userSkillRatingSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    skill_id: { type: String, required: true },
    track_id: { type: String, required: true, index: true },
    rating: { type: Number, default: 0 },
  },
  { timestamps: { updatedAt: 'updated_at' } }
);
userSkillRatingSchema.index({ user_id: 1, skill_id: 1 }, { unique: true });

const roadmapTopicSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  track_id: { type: String, required: true, index: true },
  step_number: { type: Number, required: true },
  title: { type: String, required: true },
  summary: { type: String, required: true },
  estimated_hours: { type: Number, default: 8 },
  subtopics: { type: [String], default: [] },
});

const userRoadmapProgressSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topic_id: { type: String, required: true },
  track_id: { type: String, required: true, index: true },
  completed: { type: Boolean, default: false },
  completed_at: { type: Date, default: null },
});
userRoadmapProgressSchema.index({ user_id: 1, topic_id: 1 }, { unique: true });

const resourceSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  track_id: { type: String, required: true, index: true },
  title: { type: String, required: true },
  provider: { type: String, required: true },
  resource_type: { type: String, required: true },
  difficulty: { type: String, required: true },
  duration: { type: String, required: true },
  url: { type: String, required: true },
  description: { type: String, required: true },
});

const quizQuestionSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  track_id: { type: String, required: true, index: true },
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correct_index: { type: Number, required: true },
  explanation: { type: String, required: true },
  difficulty: { type: String, default: 'Medium' },
});

const quizAttemptSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    track_id: { type: String, required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    percentage: { type: Number, required: true },
  },
  { timestamps: { createdAt: 'created_at' } }
);

const badgeSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, required: true },
  color: { type: String, required: true },
  criteria_key: { type: String, required: true },
});

const userBadgeSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  badge_id: { type: String, required: true },
  earned_at: { type: Date, default: Date.now },
});
userBadgeSchema.index({ user_id: 1, badge_id: 1 }, { unique: true });

export const User = mongoose.model('User', userSchema);
export const CareerTrack = mongoose.model('CareerTrack', careerTrackSchema);
export const Skill = mongoose.model('Skill', skillSchema);
export const UserSkillRating = mongoose.model('UserSkillRating', userSkillRatingSchema);
export const RoadmapTopic = mongoose.model('RoadmapTopic', roadmapTopicSchema);
export const UserRoadmapProgress = mongoose.model('UserRoadmapProgress', userRoadmapProgressSchema);
export const Resource = mongoose.model('Resource', resourceSchema);
export const QuizQuestion = mongoose.model('QuizQuestion', quizQuestionSchema);
export const QuizAttempt = mongoose.model('QuizAttempt', quizAttemptSchema);
export const Badge = mongoose.model('Badge', badgeSchema);
export const UserBadge = mongoose.model('UserBadge', userBadgeSchema);
