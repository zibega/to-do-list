import { authApi } from './authApi';
import { instance } from './instance';

jest.mock('./instance', () => ({
  instance: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockGet = instance.get as jest.Mock;
const mockPost = instance.post as jest.Mock;

describe('authApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls GET /auth/me and returns user', async () => {
    const user = { id: '1', username: 'roman', email: null, role: 'user', createdAt: '2026-12-09' };
    mockGet.mockResolvedValueOnce({ data: user });

    const result = await authApi.getMe();

    expect(mockGet).toHaveBeenCalledWith('/auth/me');
    expect(result).toEqual(user);
  });

  it('calls POST /auth/sign-in with credentials', async () => {
    const payload = { username: 'roman', password: 'secret' };
    const user = { id: '1', username: 'roman', email: null, role: 'user', createdAt: '2026-12-09' };
    mockPost.mockResolvedValueOnce({ data: user });

    const result = await authApi.signIn(payload);

    expect(mockPost).toHaveBeenCalledWith('/auth/sign-in', payload);
    expect(result).toEqual(user);
  });

  it('calls POST /auth/sign-out', async () => {
    mockPost.mockResolvedValueOnce({ data: {} });

    await authApi.signOut();

    expect(mockPost).toHaveBeenCalledWith('/auth/sign-out');
  });
});