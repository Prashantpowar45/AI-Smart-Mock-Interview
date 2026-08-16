import React from 'react';
import { Bot, FileCheck, Award, ArrowRight, Cpu, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface HeroProps {
  onStart: () => void;
  onOpenAuth: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onStart, onOpenAuth }) => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative overflow-hidden py-16 lg:py-24">
      {/* Dynamic Background Glow Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-indigo-600/20 to-purple-600/20 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse-glow">
          <Cpu className="w-4 h-4 text-indigo-400" />
          <span>Powered by Gemini AI & Real-time Evaluation</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.15]">
          Master Tech Interviews with <br />
          <span className="gradient-text">Personalized AI Mock Sessions</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Upload your PDF resume, generate role-specific technical questions tailored to your skills, participate in live voice/text mock interviews, and receive immediate AI scorecards.
        </p>

        {/* Primary CTA Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => {
              if (!isAuthenticated) onOpenAuth();
              else onStart();
            }}
            className="flex items-center gap-3 px-8 py-4 rounded-2xl gradient-button text-white font-bold text-base shadow-xl shadow-indigo-500/30 hover:scale-[1.02] transition-transform"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Start Free Mock Interview</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {/* Feature Grid Highlights */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          
          <div className="p-6 glass-card rounded-2xl border border-white/10">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <FileCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Resume Skill Parsing</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Extract languages, frameworks, and database experience automatically to tailor tailored interview questions.
            </p>
          </div>

          <div className="p-6 glass-card rounded-2xl border border-white/10">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">AI Adaptive Question Engine</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Tailored questions across FastAPI, React, System Design, and REST APIs categorized by difficulty level.
            </p>
          </div>

          <div className="p-6 glass-card rounded-2xl border border-white/10">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Instant Feedback & Radar</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Detailed technical scorecards, communication clarity scores, ideal sample answers, and progress charts.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
