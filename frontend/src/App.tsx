import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AuthModal } from './components/AuthModal';
import { ResumeUploader } from './components/ResumeUploader';
import { SetupInterview } from './components/SetupInterview';
import { InterviewRoom } from './components/InterviewRoom';
import { FeedbackReport } from './components/FeedbackReport';
import { Dashboard } from './components/Dashboard';
import type { InterviewSession, ResumeAnalysis } from './types';

const MainContent: React.FC = () => {
  const { isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('hero');
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  
  // State transitions
  const [activeSession, setActiveSession] = useState<InterviewSession | null>(null);
  const [reportSessionId, setReportSessionId] = useState<number | null>(null);
  const [selectedResumeId, setSelectedResumeId] = useState<number | undefined>(undefined);

  const handleResumeSuccess = (analysis: ResumeAnalysis) => {
    setSelectedResumeId(analysis.resume_id);
    setActiveTab('setup');
  };

  const handleStartSession = (session: InterviewSession) => {
    setActiveSession(session);
    setActiveTab('interview');
  };

  const handleFinishInterview = (sessionId: number) => {
    setReportSessionId(sessionId);
    setActiveTab('report');
  };

  const handleViewReport = (sessionId: number) => {
    setReportSessionId(sessionId);
    setActiveTab('report');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#080c14] flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
        <p className="text-sm text-indigo-300 font-semibold">Initializing PrepAI Smart Platform...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col font-sans">
      
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'interview') setActiveTab('setup');
          else setActiveTab(tab);
        }}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1">
        {activeTab === 'hero' && (
          <Hero
            onStart={() => setActiveTab('setup')}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {activeTab === 'resume' && (
          <ResumeUploader onSuccess={handleResumeSuccess} />
        )}

        {activeTab === 'setup' && (
          <SetupInterview
            onStartSession={handleStartSession}
            selectedResumeId={selectedResumeId}
          />
        )}

        {activeTab === 'interview' && activeSession && (
          <InterviewRoom
            session={activeSession}
            onFinish={handleFinishInterview}
          />
        )}

        {activeTab === 'report' && reportSessionId && (
          <FeedbackReport
            sessionId={reportSessionId}
            onBackToDashboard={() => setActiveTab('dashboard')}
            onNewInterview={() => setActiveTab('setup')}
          />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            onStartNewSession={() => setActiveTab('setup')}
            onViewReport={handleViewReport}
            onUploadResume={() => setActiveTab('resume')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="glass-panel border-t border-white/10 py-6 mt-12 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 AI Smart Mock Interview Platform • Built with FastAPI & React</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>FastAPI Backend</span>
            <span>•</span>
            <span>Gemini AI Integration</span>
            <span>•</span>
            <span>JWT Auth</span>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
};

export default App;
