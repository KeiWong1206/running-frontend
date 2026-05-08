export interface AnalysisResponse {
  id: string;
  user_id: string;
  video_path: string | null;
  status: string;
  shoe_type: string | null;
  surface: string | null;
  score: number | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfileStats {
  total_tests: number;
  score_avg: number;
  days_active: number;
}

export interface StartAnalysisResponse {
  id: string;
  status: string;
  message: string;
}

export interface RiskItem {
  id: string;
  analysis_id: string | null;
  area: string;
  description: string;
  level: 'high' | 'medium' | 'low';
  recommendations: string[];
}

export interface ReportResponse {
  id: string;
  analysis_id: string;
  url: string | null;
  created_at: string;
}

export interface StatsResponse {
  total_distance: number;
  avg_pace: string;
  avg_cadence: number;
  weekly_change: number;
}

export interface CreateAnalysisPayload {
  shoe_type?: string;
  surface?: string;
  video_file?: File | null;
}

export interface ExpertAppointmentResponse {
  requested: boolean;
  report_id: string;
}
