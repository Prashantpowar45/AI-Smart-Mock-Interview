export interface User {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Resume {
  id: number;
  user_id: number;
  filename: string;
  parsed_skills: string[];
  parsed_summary: string;
  match_score: number;
  uploaded_at: string;
}

export interface ResumeAnalysis {
  resume_id: number;
  filename: string;
  detected_skills: string[];
  experience_summary: string;
  match_score: number;
  recommended_roles: string[];
  suggested_improvements: string[];
}

export interface QuestionAnswer {
  id: number;
  user_answer: string;
  score: number;
  clarity_score: number;
  technical_score: number;
  structure_score: number;
  star_score?: number;
  code_efficiency_score?: number;
  feedback: string;
  suggestions: string;
}

export interface InterviewQuestion {
  id: number;
  order_index: number;
  question_text: string;
  topic?: string;
  difficulty: string;
  ideal_answer_points?: string;
  is_followup?: boolean;
  parent_question_id?: number;
  answer?: QuestionAnswer;
}

export interface InterviewSession {
  id: number;
  target_role: string;
  experience_level: string;
  difficulty: string;
  topic_focus: string;
  question_count: number;
  status: 'in_progress' | 'completed';
  overall_score: number;
  feedback_summary?: string;
  created_at: string;
  questions: InterviewQuestion[];
}

export interface DashboardStats {
  total_interviews: number;
  completed_interviews: number;
  average_score: number;
  total_resumes: number;
  skill_breakdown: { skill: string; score: number }[];
  recent_interviews: {
    id: number;
    target_role: string;
    difficulty: string;
    overall_score: number;
    status: string;
    date: string;
  }[];
  score_trends: { date: string; score: string; role: string }[];
}
