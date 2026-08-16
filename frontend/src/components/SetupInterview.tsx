import React, { useState, useEffect } from 'react';
import { Play, Sliders, Check, AlertCircle } from 'lucide-react';
import { interviewApi, resumeApi } from '../services/api';
import type { InterviewSession, Resume } from '../types';

interface SetupInterviewProps {
  onStartSession: (session: InterviewSession) => void;
  selectedResumeId?: number;
}

export const SetupInterview: React.FC<SetupInterviewProps> = ({ onStartSession, selectedResumeId }) => {
  const [targetRole, setTargetRole] = useState<string>('Full Stack Developer');
  const [experienceLevel, setExperienceLevel] = useState<string>('Mid-Level');
  const [difficulty, setDifficulty] = useState<string>('Medium');
  const [topicFocus, setTopicFocus] = useState<string>('FastAPI & React Architecture');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [resumeId, setResumeId] = useState<number | undefined>(selectedResumeId);

  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const data = await resumeApi.list();
        setResumes(data);
        if (!resumeId && data.length > 0) {
          setResumeId(data[0].id);
        }
      } catch (err) {
        console.error("Failed to load user resumes:", err);
      }
    };
    fetchResumes();
  }, []);

  const rolesList = [
    'Full Stack Developer',
    'Backend Engineer (FastAPI/Python)',
    'Frontend Developer (React/TypeScript)',
    'Database & Systems Engineer',
    'DevOps & Cloud Engineer'
  ];

  const topicsList = [
    'FastAPI & React Architecture',
    'REST API & Authentication (JWT)',
    'PostgreSQL & Database Design',
    'System Design & Microservices',
    'General Technical & Behavioral'
  ];

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const session = await interviewApi.createSession({
        target_role: targetRole,
        experience_level: experienceLevel,
        difficulty: difficulty,
        topic_focus: topicFocus,
        question_count: questionCount,
        resume_id: resumeId,
      });
      onStartSession(session);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to initialize interview session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      
      {/* Title */}
      <div className="text-center mb-8">
        <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white mb-3 shadow-lg shadow-indigo-500/20">
          <Sliders className="w-6 h-6" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">Setup Your Mock Interview</h2>
        <p className="text-sm text-slate-400 mt-2">
          Customize difficulty, topic focus, and question parameters tailored to your upcoming job interview.
        </p>
      </div>

      <form onSubmit={handleStart} className="glass-panel p-8 rounded-3xl border border-white/10 space-y-6">
        
        {/* Error Alert */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Target Role Selection */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Target Job Role
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {rolesList.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setTargetRole(role)}
                className={`p-3 rounded-xl text-left text-xs font-semibold border transition-all flex items-center justify-between ${
                  targetRole === role
                    ? 'bg-indigo-600/30 border-indigo-500 text-white shadow-md shadow-indigo-500/20'
                    : 'bg-slate-900/60 border-white/5 text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{role}</span>
                {targetRole === role && <Check className="w-4 h-4 text-indigo-400" />}
              </button>
            ))}
          </div>
        </div>

        {/* Experience Level & Difficulty */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
            >
              <option value="Junior (0-2 Yrs)" className="bg-slate-900">Junior (0-2 Yrs)</option>
              <option value="Mid-Level (2-5 Yrs)" className="bg-slate-900">Mid-Level (2-5 Yrs)</option>
              <option value="Senior (5+ Yrs)" className="bg-slate-900">Senior (5+ Yrs)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Question Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
            >
              <option value="Easy" className="bg-slate-900">Easy (Fundamental concepts)</option>
              <option value="Medium" className="bg-slate-900">Medium (Standard technical setup)</option>
              <option value="Hard" className="bg-slate-900">Hard (Architectural trade-offs)</option>
            </select>
          </div>
        </div>

        {/* Topic Focus */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Primary Focus Domain
          </label>
          <select
            value={topicFocus}
            onChange={(e) => setTopicFocus(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
          >
            {topicsList.map((t) => (
              <option key={t} value={t} className="bg-slate-900">{t}</option>
            ))}
          </select>
        </div>

        {/* Attached Resume */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Attach Resume Context</span>
            <span className="text-[10px] text-slate-400 font-normal">Optional</span>
          </label>
          <select
            value={resumeId || ''}
            onChange={(e) => setResumeId(e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-4 py-2.5 rounded-xl glass-input text-sm"
          >
            <option value="" className="bg-slate-900">No Resume (Use Standard Role Persona)</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id} className="bg-slate-900">
                📄 {r.filename} (Score: {r.match_score}%)
              </option>
            ))}
          </select>
        </div>

        {/* Question Count Slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Number of Questions
            </label>
            <span className="text-sm font-bold text-indigo-400">{questionCount} Questions</span>
          </div>
          <input
            type="range"
            min="3"
            max="10"
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* Launch CTA Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-2xl gradient-button text-white font-bold text-base flex items-center justify-center gap-3 shadow-xl shadow-indigo-500/30"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <Play className="w-5 h-5 fill-white" />
              <span>Launch Mock Interview</span>
            </>
          )}
        </button>

      </form>
    </div>
  );
};
