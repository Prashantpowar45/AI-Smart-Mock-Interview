import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Sparkles, ShieldCheck } from 'lucide-react';
import { resumeApi } from '../services/api';
import type { ResumeAnalysis } from '../types';

interface ResumeUploaderProps {
  onSuccess: (analysis: ResumeAnalysis) => void;
}

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({ onSuccess }) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    setError('');
    setLoading(true);

    try {
      const data = await resumeApi.upload(file);
      setAnalysis(data);
      onSuccess(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to parse resume. Please upload a valid PDF or text file.');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      
      {/* Title */}
      <div className="text-center mb-8">
        <div className="inline-flex p-3 rounded-2xl bg-indigo-500/20 text-indigo-400 mb-3">
          <FileText className="w-6 h-6" />
        </div>
        <h2 className="text-3xl font-extrabold text-white">AI Resume Skill Parser</h2>
        <p className="text-sm text-slate-400 mt-2">
          Upload your resume (PDF/TXT) to automatically detect tech stack experience and personalize your mock interview session.
        </p>
      </div>

      {/* Drag & Drop Card */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative p-8 sm:p-12 text-center rounded-3xl glass-panel border-2 border-dashed transition-all ${
          isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/15 hover:border-indigo-500/50'
        }`}
      >
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
            <p className="text-sm font-semibold text-indigo-300">Parsing PDF & extracting technical competencies...</p>
          </div>
        ) : (
          <div>
            <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-500/30">
              <Upload className="w-8 h-8" />
            </div>
            
            <h3 className="text-lg font-bold text-white mb-1">Drag and drop your PDF Resume here</h3>
            <p className="text-xs text-slate-400 mb-6">Supports PDF or Plain Text files up to 10MB</p>

            <label className="cursor-pointer inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-button text-white font-semibold text-sm shadow-lg shadow-indigo-500/25">
              <span>Browse Files</span>
              <input
                type="file"
                accept=".pdf,.txt,.doc,.docx"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              />
            </label>
          </div>
        )}
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mt-6 p-4 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Analysis Output View */}
      {analysis && (
        <div className="mt-8 p-6 glass-panel rounded-3xl border border-white/10 space-y-6 animate-fade-in">
          
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Analysis Result</span>
              <h3 className="text-xl font-bold text-white">{analysis.filename}</h3>
            </div>

            <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>Resume Readiness: {analysis.match_score}%</span>
            </div>
          </div>

          {/* Detected Skills Badges */}
          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Detected Technical Skills ({analysis.detected_skills.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {analysis.detected_skills.map((skill, i) => (
                <span
                  key={i}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-200 text-xs font-semibold"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Summary & Recommended Roles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Recommended Roles</h5>
              <ul className="space-y-1.5">
                {analysis.recommended_roles.map((role, idx) => (
                  <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{role}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5">
              <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Suggested Improvements</h5>
              <ul className="space-y-1.5">
                {analysis.suggested_improvements.map((tip, idx) => (
                  <li key={idx} className="text-xs text-slate-400 flex items-start gap-2">
                    <span className="text-indigo-400 font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
