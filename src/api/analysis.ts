import request from '../utils/request';
import type {
  AnalysisResponse,
  CreateAnalysisPayload,
  ExpertAppointmentResponse,
  ReportResponse,
  RiskItem,
  StartAnalysisResponse,
  StatsResponse,
  UserProfileStats,
} from '../types/analysis';

export async function createAnalysis(
  payload: CreateAnalysisPayload,
): Promise<AnalysisResponse> {
  const form = new FormData();
  if (payload.shoe_type) form.append('shoe_type', payload.shoe_type);
  if (payload.surface) form.append('surface', payload.surface);
  if (payload.video_file) form.append('video_file', payload.video_file);

  const { data } = await request.post<AnalysisResponse>('/api/analyses', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function listAnalyses(): Promise<AnalysisResponse[]> {
  const { data } = await request.get<AnalysisResponse[]>('/api/analyses');
  return data;
}

export async function getAnalysis(analysisId: string): Promise<AnalysisResponse> {
  const { data } = await request.get<AnalysisResponse>(`/api/analyses/${analysisId}`);
  return data;
}

export async function deleteAnalysis(analysisId: string): Promise<{ deleted: string }> {
  const { data } = await request.delete<{ deleted: string }>(`/api/analyses/${analysisId}`);
  return data;
}

export async function startAnalysis(analysisId: string): Promise<StartAnalysisResponse> {
  const { data } = await request.post<StartAnalysisResponse>(
    `/api/analyses/${analysisId}/start`,
  );
  return data;
}

export async function listRisks(analysisId?: string): Promise<RiskItem[]> {
  const params = analysisId ? { analysis_id: analysisId } : {};
  const { data } = await request.get<RiskItem[]>('/api/risks', { params });
  return data;
}

export async function getRisk(riskId: string): Promise<RiskItem> {
  const { data } = await request.get<RiskItem>(`/api/risks/${riskId}`);
  return data;
}

export async function getReport(reportId: string): Promise<ReportResponse> {
  const { data } = await request.get<ReportResponse>(`/api/reports/${reportId}`);
  return data;
}

export async function requestExpert(
  reportId: string,
): Promise<ExpertAppointmentResponse> {
  const { data } = await request.post<ExpertAppointmentResponse>(
    `/api/reports/${reportId}/appointment`,
  );
  return data;
}

export async function getWeeklyStats(): Promise<StatsResponse> {
  const { data } = await request.get<StatsResponse>('/api/stats/weekly');
  return data;
}

export async function getProfileStats(): Promise<UserProfileStats> {
  const { data } = await request.get<UserProfileStats>('/api/users/me/stats');
  return data;
}
