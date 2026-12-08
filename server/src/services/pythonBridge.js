import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PYTHON_SCRIPT = path.resolve(__dirname, '..', '..', '..', 'analytics', 'readiness_engine.py');

function computeFallback(payload) {
  const skills = payload.skills || [];
  const topicsTotal = Number(payload.topics_total || 7);
  const topicsCompleted = Number(payload.topics_completed || 0);
  const quizAvg = Number(payload.quiz_avg || 0);

  if (!skills.length) {
    return {
      readiness_pct: 0,
      skill_score_pct: 0,
      roadmap_score_pct: 0,
      completed_skills: 0,
      pending_skills: 0,
      category_breakdown: [],
      top_gaps: [],
      estimated_weeks: 12,
      recommendation: 'Rate your skills (1-5) to unlock readiness insights.',
      engine: 'node-fallback-v1',
    };
  }

  let totalW = 0;
  let maxW = 0;
  let completedSkills = 0;
  let pendingSkills = 0;
  const catMap = {};
  const gaps = [];

  for (const s of skills) {
    const rating = Number(s.rating || 0);
    const target = Number(s.target_level || 4);
    const weight = Number(s.weight || 1);
    const cat = s.category || 'Core';
    if (rating >= 3) completedSkills++;
    else pendingSkills++;

    totalW += (Math.min(rating, 5) / 5) * weight;
    maxW += weight;

    if (!catMap[cat]) catMap[cat] = { earned: 0, max: 0, count: 0 };
    catMap[cat].earned += (Math.min(rating, 5) / 5) * 100;
    catMap[cat].max += 100;
    catMap[cat].count += 1;

    const gap = Math.max(0, target - rating);
    if (gap > 0) {
      gaps.push({
        skill_id: s.id,
        name: s.name,
        category: cat,
        current: rating,
        target,
        gap,
        priority_score: Number((gap * weight).toFixed(2)),
      });
    }
  }

  const skillPct = maxW > 0 ? (totalW / maxW) * 100 : 0;
  const roadmapPct = topicsTotal > 0 ? (topicsCompleted / topicsTotal) * 100 : 0;
  const allZero = skills.every((s) => Number(s.rating || 0) === 0);
  const readinessPct = allZero
    ? 0
    : Math.round(Math.min(100, skillPct * 0.8 + roadmapPct * 0.15 + quizAvg * 0.05));

  gaps.sort((a, b) => b.priority_score - a.priority_score);

  return {
    readiness_pct: readinessPct,
    skill_score_pct: Math.round(skillPct),
    roadmap_score_pct: Math.round(roadmapPct),
    completed_skills: completedSkills,
    pending_skills: pendingSkills,
    category_breakdown: Object.entries(catMap).map(([category, v]) => ({
      category,
      percentage: v.max > 0 ? Math.round((v.earned / v.max) * 100) : 0,
      count: v.count,
    })),
    top_gaps: gaps.slice(0, 5),
    estimated_weeks: Math.max(1, Math.round(gaps.reduce((acc, g) => acc + g.gap, 0) * 0.45)),
    recommendation:
      readinessPct === 0
        ? 'Start by rating your 12 core skills (1-5) to calculate your baseline readiness.'
        : 'Focus on your highest-priority skill gap to accelerate readiness.',
    engine: 'node-fallback-v1',
  };
}

export function runPythonReadinessEngine(payload) {
  return new Promise((resolve) => {
    const py = spawn('python', [PYTHON_SCRIPT], { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        py.kill();
        resolve(computeFallback(payload));
      }
    }, 2500);

    py.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    py.on('error', () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(computeFallback(payload));
      }
    });

    py.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code === 0 && stdout.trim()) {
        try {
          resolve(JSON.parse(stdout));
          return;
        } catch {
          // fallback below
        }
      }
      resolve(computeFallback(payload));
    });

    py.stdin.write(JSON.stringify(payload));
    py.stdin.end();
  });
}
