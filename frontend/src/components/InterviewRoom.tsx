import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Send, Clock, Bot, CheckCircle2, GitPullRequest, Sparkles } from 'lucide-react';
import { interviewApi } from '../services/api';
import { AudioWaveform } from './AudioWaveform';
import type { InterviewSession, InterviewQuestion, QuestionAnswer } from '../types';

interface InterviewRoomProps {
  session: InterviewSession;
  onFinish: (sessionId: number) => void;
}

export const InterviewRoom: React.FC<InterviewRoomProps> = ({ session: initialSession, onFinish }) => {
  const [session, setSession] = useState<InterviewSession>(initialSession);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswer, setUserAnswer] = useState<string>('');
  
  // Voice Controls
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [audioSupported, setAudioSupported] = useState<boolean>(false);
  
  // States
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [generatingFollowup, setGeneratingFollowup] = useState<boolean>(false);
  const [lastFeedback, setLastFeedback] = useState<QuestionAnswer | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(180);

  const currentQuestion: InterviewQuestion | undefined = session.questions[currentIndex];
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setAudioSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setUserAnswer((prev) => (prev ? prev + ' ' + transcript : transcript));
      };

      rec.onend = () => setIsRecording(false);
      recognitionRef.current = rec;
    }
  }, []);

  useEffect(() => {
    setTimeLeft(180);
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [currentIndex]);

  const handleReadQuestion = () => {
    if (!currentQuestion || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentQuestion.question_text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleTriggerFollowup = async () => {
    if (!currentQuestion || !userAnswer.trim()) return;
    setGeneratingFollowup(true);
    try {
      const followup = await interviewApi.generateFollowup({
        question_id: currentQuestion.id,
        user_answer: userAnswer,
      });

      // Append follow-up question to session questions list
      const updatedQuestions = [...session.questions, followup];
      setSession({ ...session, questions: updatedQuestions, question_count: updatedQuestions.length });
      
      // Auto move to follow-up question
      setCurrentIndex(updatedQuestions.length - 1);
      setUserAnswer('');
      setLastFeedback(null);
    } catch (err) {
      console.error("Failed to generate follow-up:", err);
    } finally {
      setGeneratingFollowup(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentQuestion || !userAnswer.trim()) return;
    setSubmitting(true);

    try {
      const result = await interviewApi.submitAnswer({
        question_id: currentQuestion.id,
        user_answer: userAnswer,
      });

      setLastFeedback(result);

      const updatedQuestions = session.questions.map((q) =>
        q.id === currentQuestion.id ? { ...q, answer: result } : q
      );
      setSession({ ...session, questions: updatedQuestions });

      setTimeout(() => {
        if (currentIndex < session.questions.length - 1) {
          setCurrentIndex((prev) => prev + 1);
          setUserAnswer('');
          setLastFeedback(null);
        } else {
          onFinish(session.id);
        }
      }, 1800);

    } catch (err) {
      console.error("Failed to submit answer:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!currentQuestion) return null;

  const isLastQuestion = currentIndex === session.questions.length - 1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 border border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                {session.target_role} • {session.difficulty}
              </span>
              {currentQuestion.is_followup && (
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[10px] font-bold uppercase tracking-wide flex items-center gap-1 animate-pulse">
                  <GitPullRequest className="w-3 h-3" /> AI Follow-Up Probe
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-white">Question {currentIndex + 1} of {session.question_count}</h3>
          </div>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-white/10 text-xs font-semibold text-indigo-300">
          <Clock className="w-4 h-4 text-indigo-400 animate-pulse" />
          <span>Time Remaining: {formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / session.question_count) * 100}%` }}
        />
      </div>

      {/* Question Container Card */}
      <div className="glass-panel p-8 rounded-3xl border border-white/10 space-y-6">
        
        <div className="flex items-start justify-between gap-4">
          <span className="px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            Category: {currentQuestion.topic || session.topic_focus}
          </span>

          <button
            onClick={handleReadQuestion}
            className={`p-2 rounded-xl border transition-colors flex items-center gap-2 text-xs font-semibold ${
              isSpeaking
                ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300 animate-pulse'
                : 'bg-slate-900/60 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Read Question Aloud"
          >
            {isSpeaking ? <Volume2 className="w-4 h-4 text-indigo-400" /> : <VolumeX className="w-4 h-4" />}
            <span>{isSpeaking ? 'Reading...' : 'Listen'}</span>
          </button>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
          {currentQuestion.question_text}
        </h2>

        {/* Live Audio Waveform Visualizer */}
        <AudioWaveform isRecording={isRecording} />

        {/* Answer Input Box */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <span>Your Response</span>
            </label>

            {audioSupported && (
              <button
                type="button"
                onClick={toggleRecording}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isRecording
                    ? 'bg-red-500/20 text-red-400 border border-red-500/40 shadow-lg shadow-red-500/20'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-indigo-400" />}
                <span>{isRecording ? 'Stop Recording' : 'Dictate Answer'}</span>
              </button>
            )}
          </div>

          <textarea
            rows={5}
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Type your structured answer or dictation..."
            className="w-full p-4 rounded-2xl glass-input text-sm leading-relaxed"
          />
        </div>

        {/* Instant LLM Evaluation Overlay */}
        {lastFeedback && (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs space-y-2 animate-fade-in">
            <div className="flex items-center justify-between font-bold text-sm text-emerald-200">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> LLM Function Evaluation Complete
              </span>
              <span>Score: {lastFeedback.score}%</span>
            </div>
            <p>{lastFeedback.feedback}</p>
          </div>
        )}

        {/* Submit Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          
          {/* AI Follow-up Probe Trigger */}
          <button
            type="button"
            onClick={handleTriggerFollowup}
            disabled={generatingFollowup || !userAnswer.trim()}
            className="px-4 py-2.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-200 font-semibold text-xs flex items-center gap-2 disabled:opacity-40"
          >
            {generatingFollowup ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-purple-300" />
                <span>AI Follow-Up Probe</span>
              </>
            )}
          </button>

          <button
            onClick={handleSubmitAnswer}
            disabled={submitting || !userAnswer.trim()}
            className="px-6 py-3 rounded-xl gradient-button text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-indigo-500/25 disabled:opacity-50"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>{isLastQuestion ? 'Submit & Finish' : 'Submit & Next Question'}</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>

        </div>

      </div>

    </div>
  );
};
