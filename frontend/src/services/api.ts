import axios from 'axios';
import type { 
  User, 
  Resume, 
  ResumeAnalysis, 
  InterviewSession, 
  InterviewQuestion,
  QuestionAnswer, 
  DashboardStats 
} from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: async (data: any) => {
    const res = await api.post('/auth/register', data);
    return res.data;
  },
  login: async (data: any) => {
    const res = await api.post('/auth/login', data);
    return res.data;
  },
  getMe: async (): Promise<User> => {
    const res = await api.get('/auth/me');
    return res.data;
  },
};

export const resumeApi = {
  upload: async (file: File): Promise<ResumeAnalysis> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  list: async (): Promise<Resume[]> => {
    const res = await api.get('/resume/list');
    return res.data;
  },
};

export const interviewApi = {
  createSession: async (data: {
    target_role: string;
    experience_level: string;
    difficulty: string;
    topic_focus: string;
    question_count: number;
    resume_id?: number;
  }): Promise<InterviewSession> => {
    const res = await api.post('/interview/create', data);
    return res.data;
  },
  getSession: async (id: number): Promise<InterviewSession> => {
    const res = await api.get(`/interview/${id}`);
    return res.data;
  },
  submitAnswer: async (data: {
    question_id: number;
    user_answer: string;
  }): Promise<QuestionAnswer> => {
    const res = await api.post('/interview/submit-answer', data);
    return res.data;
  },
  generateFollowup: async (data: {
    question_id: number;
    user_answer: string;
  }): Promise<InterviewQuestion> => {
    const res = await api.post('/interview/generate-followup', data);
    return res.data;
  },
  starAnalysis: async (user_answer: string) => {
    const res = await api.post('/interview/star-analysis', { user_answer });
    return res.data;
  },
};

export const feedbackApi = {
  getReport: async (sessionId: number): Promise<InterviewSession> => {
    const res = await api.get(`/feedback/${sessionId}`);
    return res.data;
  },
};

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const res = await api.get('/dashboard/stats');
    return res.data;
  },
};

export const llmApi = {
  getTools: async () => {
    const res = await api.get('/llm/tools');
    return res.data;
  },
};

export const codeApi = {
  analyzeCode: async (code: string, language: string = "python") => {
    const res = await api.post('/code/analyze', { code, language });
    return res.data;
  },
};

export default api;
