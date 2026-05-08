export interface LoginPayload {
  username: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email?: string | null;
  password: string;
  confirm_password: string;
}

export interface SendResetCodePayload {
  mobile: string;
}

export interface ResetPasswordPayload {
  mobile: string;
  code: string;
  new_password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface UserInfo {
  id: number;
  username: string;
  email?: string | null;
  mobile?: string | null;
  created_at?: string | null;
}

export interface PasswordResetCodeResponse {
  sent: boolean;
  expires_at: string;
}

export interface PasswordResetConfirmResponse {
  reset: boolean;
}
