import React, { useEffect, useState } from 'react';
import { Award, FileText, PlayCircle, TrendingUp, Calendar, ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts';
import { dashboardApi } from '../services/api';
import type { DashboardStats } from '../types';

interface DashboardProps {
  onStartNewSession: () => void;
  onViewReport: (sessionId: number) => void;
  onUploadResume: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onStartNewSession,
  onViewReport,
  onUploadResume,
}) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardApi.getStats();
      setStats(data);
    } catch (err) {
      setError('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-indigo-300">Loading your interview performance analytics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center">
        <p className="text-red-400 font-semibold mb-4">{error || 'Dashboard unavailable.'}</p>
        <button
          onClick={fetchStats}
          className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-fade-in">
      
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">User Performance Control Center</span>
          <h1 className="text-3xl font-extrabold text-white">Interview Dashboard</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onUploadResume}
            className="px-5 py-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-white text-xs font-bold flex items-center gap-2 border border-white/10"
          >
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>Upload Resume</span>
          </button>

          <button
            onClick={onStartNewSession}
            className="px-5 py-3 rounded-xl gradient-button text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/25"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Start New Interview</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase">Total Sessions</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400">
              <PlayCircle className="w-5 h-5" />
            </div>
          </div>
          <span className="text-3xl font-black text-white">{stats.total_interviews}</span>
          <p className="text-[11px] text-slate-400 mt-1">{stats.completed_interviews} Completed</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase">Average Score</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <span className="text-3xl font-black text-white">{stats.average_score}%</span>
          <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> High readiness level
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase">Resumes Analyzed</span>
            <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <span className="text-3xl font-black text-white">{stats.total_resumes}</span>
          <p className="text-[11px] text-purple-300 mt-1">Skills extracted</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase">Completion Rate</span>
            <div className="p-2.5 rounded-xl bg-pink-500/20 text-pink-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <span className="text-3xl font-black text-white">
            {stats.total_interviews ? Math.round((stats.completed_interviews / stats.total_interviews) * 100) : 100}%
          </span>
          <p className="text-[11px] text-slate-400 mt-1">Full evaluation records</p>
        </div>

      </div>

      {/* Visual Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Score Trend Area Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
            Interview Score Progress Trend
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.score_trends}>
                <defs>
                  <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="score" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#scoreColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Matrix Bar Chart */}
        <div className="glass-panel p-6 rounded-3xl border border-white/10">
          <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
            <Award className="w-4 h-4 text-purple-400" />
            Detected Tech Stack Mastery
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.skill_breakdown}>
                <XAxis dataKey="skill" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }} />
                <Bar dataKey="score" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Recent Interviews Table */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10">
        <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-400" />
          Recent Interview History
        </h3>

        {stats.recent_interviews.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No mock interviews recorded yet. Click "Start New Interview" to begin your first practice session!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 uppercase">
                  <th className="py-3 px-4">Target Role</th>
                  <th className="py-3 px-4">Difficulty</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stats.recent_interviews.map((item) => (
                  <tr key={item.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-white">{item.target_role}</td>
                    <td className="py-3.5 px-4 text-slate-300">{item.difficulty}</td>
                    <td className="py-3.5 px-4 text-slate-400">{item.date}</td>
                    <td className="py-3.5 px-4 font-bold text-indigo-300">{item.overall_score}%</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase ${
                        item.status === 'completed' 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => onViewReport(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600 text-indigo-300 hover:text-white font-semibold text-[11px] transition-colors inline-flex items-center gap-1"
                      >
                        <span>Report</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
