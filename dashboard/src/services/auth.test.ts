import { loginWithEmail, loginWithSMS, verifyCode } from './auth';

const mockFetch = global.fetch = jest.fn();

describe('auth requests', () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it('loginWithEmail - success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ token: 'fake-token' }),
    } as Response);

    const response = await loginWithEmail('test@example.com', 'password123');
    expect(response).toEqual({ token: 'fake-token' });
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/auth/login/email'), expect.anything());
  });

  it('loginWithSMS - success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ token: 'fake-token' }),
    } as Response);

    const response = await loginWithSMS('test@example.com', 'password123');
    expect(response).toEqual({ token: 'fake-token' });
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/auth/login/sms'), expect.anything());
  });

  it('verifyCode - no message in error', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    } as Response);

    await expect(verifyCode('test@example.com', '123456')).rejects.toThrow('Error en la solicitud');
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/auth/verify'), expect.anything());
  }); 
});
