import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { initDatabase } from './db/database.js';
import authRoutes from './routes/auth.js';
import careersRoutes from './routes/careers.js';
import skillsRoutes from './routes/skills.js';
import roadmapRoutes from './routes/roadmap.js';
import quizRoutes from './routes/quiz.js';
import resourcesRoutes from './routes/resources.js';
import progressRoutes from './routes/progress.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    service: 'CareerPath API',
    runtime: `Node ${process.version}`,
    database: 'MongoDB Atlas (Mongoose)',
    dbState: states[mongoose.connection.readyState] || 'unknown',
    analytics: 'Python 3 Readiness Engine',
    timestamp: new Date().toISOString(),
  });
});

app.get('/logo.png', (_req, res) => {
  const logoPath = path.resolve(__dirname, '..', '..', 'client', 'public', 'logo.png');
  if (fs.existsSync(logoPath)) return res.sendFile(logoPath);
  res.status(404).end();
});

app.get('/privacy', (_req, res) => {
  const mdPath = path.resolve(__dirname, '..', '..', 'PRIVACY_POLICY.md');
  const raw = fs.existsSync(mdPath)
    ? fs.readFileSync(mdPath, 'utf-8')
    : '# Privacy Policy for CareerPath';
  const escape = (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const htmlBody = raw
    .split('\n')
    .map((line) => {
      if (line.startsWith('# ')) return `<h1>${escape(line.slice(2))}</h1>`;
      if (line.startsWith('## ')) return `<h2>${escape(line.slice(3))}</h2>`;
      if (line.startsWith('- ')) return `<li>${escape(line.slice(2)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</li>`;
      if (line.trim() === '---') return '<hr />';
      if (!line.trim()) return '';
      return `<p>${escape(line).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</p>`;
    })
    .join('\n');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>CareerPath — Privacy Policy</title>
  <style>
    body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#0A0F1A; color:#CBD5E1; line-height:1.65; padding:20px; }
    main { max-width:760px; margin:0 auto; background:#111927; border:1px solid rgba(255,255,255,0.08); border-radius:22px; padding:26px; }
    h1 { color:#FFFFFF; margin-top:0; font-size:24px; }
    h2 { color:#10B981; margin-top:22px; font-size:17px; }
    p, li { font-size:14px; }
    strong { color:#FFFFFF; }
    hr { border:none; border-top:1px solid rgba(255,255,255,0.08); margin:16px 0; }
  </style>
</head>
<body>
  <main>
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid rgba(255,255,255,0.08)">
      <img src="/logo.png" alt="CareerPath" style="width:52px;height:52px;border-radius:14px" />
      <div>
        <div style="font-size:18px;font-weight:700;color:#fff">CareerPath</div>
        <div style="font-size:11px;letter-spacing:2px;color:#38BDF8;font-weight:700">PLAN • LEARN • GROW</div>
      </div>
    </div>
    ${htmlBody}
  </main>
</body>
</html>`);
});

app.use('/api/auth', authRoutes);
app.use('/api/careers', careersRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/resources', resourcesRoutes);
app.use('/api/progress', progressRoutes);

const clientDist = path.resolve(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CareerPath Node API listening on http://localhost:${PORT}/api`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB Atlas:', err.message);
    process.exit(1);
  });
