import { Router } from 'express';
import bcrypt from 'bcryptjs';
import {
  User,
  UserSkillRating,
  UserRoadmapProgress,
  QuizAttempt,
  UserBadge,
} from '../models/index.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

function sanitizeUser(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  delete obj.password_hash;
  obj.id = String(obj._id);
  return obj;
}

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, degree, college, activeTrackId } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const hash = bcrypt.hashSync(password, 10);
    const chosenTrack = activeTrackId || 'software-developer';
    const enrolled = Array.from(
      new Set(['cyber-security-analyst', 'data-analyst', chosenTrack])
    );

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password_hash: hash,
      degree: (degree || 'Computer Science').trim(),
      college: (college || 'Tech University').trim(),
      active_track_id: chosenTrack,
      enrolled_tracks: enrolled,
    });

    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email, newPassword } = req.body || {};
    if (!email) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(404).json({ error: 'No account found for that email address.' });
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters.' });
      }
      user.password_hash = bcrypt.hashSync(newPassword, 10);
      await user.save();
      return res.json({ message: 'Password updated successfully. You can now sign in.' });
    }

    res.json({ message: 'Reset verified! Enter a new password to complete recovery.', verified: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name, degree, college, bio } = req.body || {};
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    if (name !== undefined) user.name = name.trim();
    if (degree !== undefined) user.degree = degree.trim();
    if (college !== undefined) user.college = college.trim();
    if (bio !== undefined) user.bio = bio.trim();

    await user.save();
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function purgeUserAndData(userId) {
  await Promise.all([
    UserSkillRating.deleteMany({ user_id: userId }),
    UserRoadmapProgress.deleteMany({ user_id: userId }),
    QuizAttempt.deleteMany({ user_id: userId }),
    UserBadge.deleteMany({ user_id: userId }),
    User.findByIdAndDelete(userId),
  ]);
}

router.delete('/account', requireAuth, async (req, res) => {
  try {
    await purgeUserAndData(req.user.userId);
    res.json({ message: 'Your account and all associated data have been permanently deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/delete-account', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required to confirm account deletion.' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    await purgeUserAndData(user._id);
    res.json({ message: 'Your CareerPath account and all personal/progress data have been permanently deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
