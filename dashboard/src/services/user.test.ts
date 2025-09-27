import {
  registerUser,
  requestCode,
  verify,
  changePassword,
  requestPasswordReset,
  resetPassword,
} from './users'; // Ajusta la ruta si es diferente

const mockFetch = global.fetch = jest.fn();

beforeAll(() => {
  process.env.NEXT_PUBLIC_API_BASE = 'https://fake.api';
});

beforeEach(() => {
  mockFetch.mockReset();
});

describe('user auth and password flows', () => {
  it('registerUser - success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    } as Response);

    const response = await registerUser('John', 'Doe', 'john@example.com', '123456789', 'pass123');
    expect(response).toEqual({ success: true });
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/users/register'),
      expect.objectContaining({
        method: 'POST',
      })
    );
  });

  it('requestCode - failure', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'User not found' }),
    } as Response);

    await expect(requestCode('notfound@example.com')).rejects.toThrow('User not found');
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/users/request-code'), expect.anything());

  });

  it('verify - success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ verified: true }),
    } as Response);

    const res = await verify('john@example.com', '123456');
    expect(res).toEqual({ verified: true });
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/users/verify'), expect.anything());

  });

  it('changePassword - generic error fallback', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    } as Response);

    await expect(changePassword('john@example.com', 'oldpass', 'newpass')).rejects.toThrow('Error en la solicitud');
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/users/change-password'), expect.anything());

  });

  it('requestPasswordReset - success', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ sent: true }),
    } as Response);

    const res = await requestPasswordReset('john@example.com');
    expect(res).toEqual({ sent: true });
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/users/request-password-reset'), expect.anything());

  });

  it('resetPassword - failure with message', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Invalid code' }),
    } as Response);

    await expect(resetPassword('john@example.com', 'wrongcode', 'newpass')).rejects.toThrow('Invalid code');
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/users/reset-password'), expect.anything());

  });
});
