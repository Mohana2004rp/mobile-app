-- CareerPath Relational Database Schema (SQLite)

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  degree TEXT DEFAULT 'MCA',
  college TEXT DEFAULT 'RVS College of Arts and Science',
  bio TEXT DEFAULT 'Building skills for a personalized tech career roadmap.',
  streak_days INTEGER DEFAULT 3,
  xp INTEGER DEFAULT 0,
  active_track_id TEXT DEFAULT 'software-developer',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS career_tracks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  short_title TEXT NOT NULL,
  icon TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  description TEXT NOT NULL,
  avg_salary TEXT NOT NULL,
  demand_level TEXT NOT NULL,
  learning_curve TEXT NOT NULL,
  overview TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS user_tracks (
  user_id INTEGER NOT NULL,
  track_id TEXT NOT NULL,
  enrolled_order INTEGER NOT NULL,
  PRIMARY KEY (user_id, track_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (track_id) REFERENCES career_tracks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skills (
  id TEXT PRIMARY KEY,
  track_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  target_level INTEGER NOT NULL DEFAULT 4,
  weight REAL NOT NULL DEFAULT 1.0,
  description TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  FOREIGN KEY (track_id) REFERENCES career_tracks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_skill_ratings (
  user_id INTEGER NOT NULL,
  skill_id TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, skill_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS roadmap_topics (
  id TEXT PRIMARY KEY,
  track_id TEXT NOT NULL,
  step_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  estimated_hours INTEGER NOT NULL DEFAULT 8,
  subtopics_json TEXT NOT NULL,
  FOREIGN KEY (track_id) REFERENCES career_tracks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_roadmap_progress (
  user_id INTEGER NOT NULL,
  topic_id TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  completed_at DATETIME,
  PRIMARY KEY (user_id, topic_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (topic_id) REFERENCES roadmap_topics(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS resources (
  id TEXT PRIMARY KEY,
  track_id TEXT NOT NULL,
  title TEXT NOT NULL,
  provider TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  duration TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT NOT NULL,
  FOREIGN KEY (track_id) REFERENCES career_tracks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_resource_bookmarks (
  user_id INTEGER NOT NULL,
  resource_id TEXT NOT NULL,
  PRIMARY KEY (user_id, resource_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quiz_questions (
  id TEXT PRIMARY KEY,
  track_id TEXT NOT NULL,
  question TEXT NOT NULL,
  options_json TEXT NOT NULL,
  correct_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Medium',
  FOREIGN KEY (track_id) REFERENCES career_tracks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  track_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  percentage INTEGER NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (track_id) REFERENCES career_tracks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS badges (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL,
  criteria_key TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_badges (
  user_id INTEGER NOT NULL,
  badge_id TEXT NOT NULL,
  earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, badge_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (badge_id) REFERENCES badges(id) ON DELETE CASCADE
);
