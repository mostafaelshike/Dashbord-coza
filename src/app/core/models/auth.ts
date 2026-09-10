export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  addresses?: Array<{ city?: string; street?: string; details?: string; phone?: string }>;
}

export interface LoginResponse {
  message: string;
  token: string;
  role: 'user' | 'admin';
  user: AuthUser;
}
