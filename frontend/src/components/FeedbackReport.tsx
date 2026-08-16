import React, { useEffect, useState } from 'react';
import { Trophy, Award, RotateCcw, Sparkles, BookOpen, GitPullRequest } from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import confetti from 'canvas-confetti';
import { feedbackApi } from '../services/api';
import type { InterviewSession } from '../types';

interface FeedbackReportProps {
  sessionId: number;
  onBackToDashboard: () => void;
  onNewInterview: () => void;
}

export const FeedbackReport: React.FC<FeedbackReportProps> = ({
  sessionId,
  onBackToDashboard,
  onNewInterview,
}) => {
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await feedbackApi.getReport(sessionId);
        setSession(data);
        if (data.overall_score >= 70) {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        }
      } catch (err) {
        setError('Failed to load feedback report.');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-indigo-300">Synthesizing Multi-Dimensional Evaluation Scorecard...</p>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center text-red-400 font-semibold">
        {error || 'Session report unavailable.'}
      </div>
    );
  }

  const answers = session.questions.map(q => q.answer).filter(Boolean);
  const avgClarity = answers.length ? answers.reduce((acc, a) => acc + (a?.clarity_score || 75), 0) / answers.length : 78;
  const avgTechnical = answers.length ? answers.reduce((acc, a) => acc + (a?.technical_score || 75), 0) / answers.length : 82;
  const avgStructure = answers.length ? answers.reduce((acc, a) => acc + (a?.structure_score || 75), 0) / answers.length : 80;
  const avgStar = answers.length ? answers.reduce((acc, a) => acc + (a?.star_score || 75), 0) / answers.length : 76;
  const avgEfficiency = answers.length ? answers.reduce((acc, a) => acc + (a?.code_efficiency_score || 75), 0) / answers.length : 80;

  const radarData = [
    { subject: 'Technical Depth', score: round(avgTechnical) },
    { subject: 'Communication Clarity', score: round(avgClarity) },
    { subject: 'Response Structure', score: round(avgStructure) },
    { subject: 'STAR Framework', score: round(avgStar) },
    { subject: 'Code Efficiency', score: round(avgEfficiency) },
    { subject: 'Overall Score', score: round(session.overall_score) },
  ];

  function round(val: number) {
    return Math.round(val * 10) / 10;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      
      {/* Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-56 h-56 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold mb-3">
              <Trophy className="w-4 h-4 text-indigo-400" />
              <span>Multi-Dimensional AI Interview Scorecard</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">{session.target_role}</h1>
            <p className="text-xs text-slate-400 mt-1">
              Difficulty: {session.difficulty} • Domain: {session.topic_focus} • Questions Evaluated: {session.question_count}
            </p>
          </div>

          <div className="flex items-center gap-4 px-6 py-4 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/30">
            <div className="text-right">
              <span className="block text-[10px] text-indigo-300 uppercase tracking-wider font-semibold">Overall LLM Score</span>
              <span className="text-3xl font-black text-white">{session.overall_score}%</span>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/20 text-indigo-400">
              <Award className="w-8 h-8" />
            </div>
          </div>
        </div>

        {session.feedback_summary && (
          <div className="mt-6 p-4 rounded-2xl bg-slate-900/60 border border-white/5 text-slate-300 text-sm leading-relaxed">
            <p><strong className="text-indigo-400">AI Evaluator Appraisal:</strong> {session.feedback_summary}</p>
          </div>
        )}
      </div>

      {/* Analytics Radar & Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Radar Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Competency Radar
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255, 255, 255, 0.1)" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar name="Score" dataKey="score" stroke="#818cf8" fill="#6366f1" fillOpacity={0.45} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Criterion Bars */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col justify-between space-y-4">
          <h3 className="text-sm font-bold text-white mb-2">Detailed Evaluation Rubric</h3>
          
          <div className="space-y-3.5">
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">Technical Depth & Accuracy</span>
                <span className="text-indigo-400">{round(avgTechnical)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500" style={{ width: `${avgTechnical}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">Communication Clarity</span>
                <span className="text-purple-400">{round(avgClarity)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500" style={{ width: `${avgClarity}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">STAR Methodology</span>
                <span className="text-emerald-400">{round(avgStar)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: `${avgStar}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-300">Code & Time Complexity</span>
                <span className="text-pink-400">{round(avgEfficiency)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-pink-500" style={{ width: `${avgEfficiency}%` }} />
              </div>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button
              onClick={onNewInterview}
              className="flex-1 py-3 rounded-xl gradient-button text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Practice Another Session</span>
            </button>
            <button
              onClick={onBackToDashboard}
              className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors"
            >
              Dashboard
            </button>
          </div>
        </div>

      </div>

      {/* Per Question Analysis */}
      <div className="space-y-6">
        <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          Per-Question Function Call Evaluation Breakdown
        </h3>

        {session.questions.map((q, idx) => (
          <div key={q.id} className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
            
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  Question {idx + 1} • {q.topic}
                </span>
                {q.is_followup && (
                  <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <GitPullRequest className="w-3 h-3" /> AI Follow-Up
                  </span>
                )}
              </div>
              {q.answer && (
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-xs">
                  Score: {q.answer.score}%
                </span>
              )}
            </div>

            <h4 className="text-base font-bold text-white">{q.question_text}</h4>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Submitted Answer</span>
              <p className="text-xs text-slate-200 leading-relaxed italic">
                "{q.answer?.user_answer || 'No response recorded.'}"
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/20 space-y-1.5">
                <span className="font-bold text-indigo-300 uppercase tracking-wider text-[10px]">Expected Rubric Points</span>
                <p className="text-slate-300 whitespace-pre-line leading-relaxed">{q.ideal_answer_points}</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/20 space-y-1.5">
                <span className="font-bold text-purple-300 uppercase tracking-wider text-[10px]">LLM Suggestions & Tips</span>
                <p className="text-slate-300 leading-relaxed">{q.answer?.suggestions}</p>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
