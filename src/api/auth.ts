import request from '../utils/request';
import {
  LoginPayload,
  PasswordResetCodeResponse,
  PasswordResetConfirmResponse,
  RegisterPayload,
  ResetPasswordPayload,
  SendResetCodePayload,
  TokenResponse,
  UserInfo,
} from '../types/auth';

export async function login(payload: LoginPayload): Promise<TokenResponse> {
  const { data } = await request.post<TokenResponse>('/api/users/login', payload);
  return data;
}

export async function register(payload: RegisterPayload): Promise<UserInfo> {
  const { data } = await request.post<UserInfo>('/api/users', payload);
  return data;
}

export async function sendResetCode(
  payload: SendResetCodePayload,
): Promise<PasswordResetCodeResponse> {
  const { data } = await request.post<PasswordResetCodeResponse>(
    '/api/users/password-reset/request-code',
    payload,
  );
  return data;
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<PasswordResetConfirmResponse> {
  const { data } = await request.post<PasswordResetConfirmResponse>(
    '/api/users/password-reset/confirm',
    payload,
  );
  return data;
}

export async function getUserInfo(): Promise<UserInfo> {
  const { data } = await request.get<UserInfo>('/api/users/me');
  return data;
}
