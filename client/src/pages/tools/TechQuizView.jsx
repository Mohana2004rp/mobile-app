import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useTheme } from '../../context/ThemeContext';

export default function TechQuizView({ activeTrack, onBack, onQuizSubmitted, onBadgeEarned }) {
  const { currentTheme } = useTheme();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const trackId = activeTrack?.id || 'software-developer';

  const loadQuiz = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    try {
      const data = await apiRequest(`/quiz/${trackId}`);
      setQuestions(data.questions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, [trackId]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await apiRequest(`/quiz/${trackId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setResult(res);
      if (res.newlyAwardedBadges?.length) {
        onBadgeEarned?.(res.newlyAwardedBadges);
      }
      onQuizSubmitted?.();
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="px-4 pb-8 pt-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#141D2E] text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-purple-400">
            QUICK TOOL // TECH QUIZ
          </div>
          <h1 className="text-lg font-bold text-white">{activeTrack?.title}</h1>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Preparing Tech Quiz...</div>
      ) : result ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 space-y-4">
          <div className="rounded-3xl border border-purple-500/35 bg-[#19152E] p-5 text-center">
            <Trophy className="mx-auto h-9 w-9 text-amber-400" />
            <div className="mt-2 text-2xl font-bold text-white">
              {result.score} / {result.total} ({result.percentage}%)
            </div>
            <p className="mt-1 text-xs text-slate-300">
              +{result.score * 20} XP earned •{' '}
              {result.percentage >= 80 ? 'Quiz Ace threshold cleared!' : 'Score 80%+ to unlock Quiz Ace badge!'}
            </p>
            <button
              type="button"
              onClick={loadQuiz}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
            </button>
          </div>

          {result.review.map((item, idx) => (
            <div key={item.id} className="rounded-3xl border border-white/[0.08] bg-[#111927] p-4">
              <div className="flex items-start gap-2">
                {item.isCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                )}
                <div>
                  <div className="text-xs font-bold text-white">
                    Q{idx + 1}. {item.question}
                  </div>
                  <div className="mt-1 text-[11px] text-emerald-300">
                    Answer: {item.options[item.correctIndex]}
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-400">{item.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      ) : (
        <div className="mt-4 space-y-3.5">
          {questions.map((q, idx) => (
            <div key={q.id} className="rounded-3xl border border-white/[0.08] bg-[#111927] p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-purple-400">QUESTION 0{idx + 1}</span>
                <span className="rounded-lg bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                  {q.difficulty}
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-white">{q.question}</h3>

              <div className="mt-3 space-y-2">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={`w-full rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${
                        selected
                          ? 'border-purple-400 bg-purple-500/20 font-semibold text-white'
                          : 'border-white/[0.07] bg-[#0B111C] text-slate-300 hover:border-white/20'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            type="button"
            disabled={submitting || answeredCount < questions.length}
            onClick={handleSubmit}
            className="w-full rounded-2xl py-3.5 text-xs font-semibold text-white shadow-lg disabled:opacity-50"
            style={{
              background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
            }}
          >
            {submitting
              ? 'Grading Quiz...'
              : `Submit Quiz (${answeredCount}/${questions.length} answered)`}
          </button>
        </div>
      )}
    </div>
  );
}
