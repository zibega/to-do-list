import { instance } from './instance';

export interface AuthUser {
  id: string;
  email: string | null;
  username: string;
  role: string;
  createdAt: string;
}

export interface SignInPayload {
  username: string;
  password: string;
}

export const authApi = {
  getMe: () => instance.get<AuthUser>('/auth/me').then((res) => res.data),

  signIn: (payload: SignInPayload) =>
    instance.post<AuthUser>('/auth/sign-in', payload).then((res) => res.data),

  signOut: () => instance.post('/auth/sign-out'),
};
