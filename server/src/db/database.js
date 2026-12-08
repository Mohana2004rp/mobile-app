import dns from 'node:dns';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {
  CAREER_TRACKS,
  SKILLS,
  ROADMAP_TOPICS,
  RESOURCES,
  QUIZ_QUESTIONS,
  BADGES,
} from './seedData.js';
import {
  User,
  CareerTrack,
  Skill,
  RoadmapTopic,
  Resource,
  QuizQuestion,
  Badge,
} from '../models/index.js';

function bulkUpsert(Model, items, transformFn = (x) => x) {
  const ops = items.map((raw) => {
    const { id, ...rest } = transformFn(raw);
    return {
      updateOne: {
        filter: { _id: id },
        update: { $set: { _id: id, ...rest } },
        upsert: true,
      },
    };
  });
  return Model.bulkWrite(ops);
}

export async function initDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in server/.env');
  }

  // Ensure SRV lookups work even when local router DNS blocks _mongodb._tcp SRV queries
  if (uri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // ignore if system prevents overriding DNS
    }
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log('Connected to MongoDB Atlas');

  await Promise.all([
    bulkUpsert(CareerTrack, CAREER_TRACKS),
    bulkUpsert(Skill, SKILLS),
    bulkUpsert(RoadmapTopic, ROADMAP_TOPICS, (tp) => ({
      ...tp,
      subtopics: JSON.parse(tp.subtopics_json || '[]'),
    })),
    bulkUpsert(Resource, RESOURCES),
    bulkUpsert(QuizQuestion, QUIZ_QUESTIONS, (q) => ({
      ...q,
      options: JSON.parse(q.options_json || '[]'),
    })),
    bulkUpsert(Badge, BADGES),
  ]);

  let demoUser = await User.findOne({ email: 'student@college.edu' });
  if (!demoUser) {
    const hash = bcrypt.hashSync('password123', 10);
    demoUser = await User.create({
      name: 'Eswaran L',
      email: 'student@college.edu',
      password_hash: hash,
      degree: 'MCA',
      college: 'RVS College of Arts and Science',
      bio: 'MCA student crafting a personalized software & full-stack career roadmap.',
      streak_days: 5,
      xp: 120,
      active_track_id: 'software-developer',
      enrolled_tracks: ['cyber-security-analyst', 'data-analyst', 'software-developer'],
    });
  } else if (!demoUser.enrolled_tracks?.length) {
    demoUser.enrolled_tracks = ['cyber-security-analyst', 'data-analyst', 'software-developer'];
    await demoUser.save();
  }
}
