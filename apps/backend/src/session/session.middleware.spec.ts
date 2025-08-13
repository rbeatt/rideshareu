import { SupabaseClient } from '@supabase/supabase-js';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { SessionMiddleware } from './session.middleware';

describe('SessionMiddleware', () => {
  let sessionMiddleware: SessionMiddleware;
  let mockSupabaseClient: SupabaseClient;
  let mockSupabaseProvider: jest.Mocked<SupabaseProvider>;
  let setSessionMock: jest.Mock;

  let req: any;
  let res: any;
  let next: jest.Mock;

  beforeEach(() => {
    setSessionMock = jest.fn();

    mockSupabaseClient = {
      auth: {
        setSession: setSessionMock,
      },
    } as unknown as SupabaseClient;

    setSessionMock.mockResolvedValue({ error: null });

    mockSupabaseProvider = {
      getClient: jest.fn().mockReturnValue(mockSupabaseClient),
    } as unknown as jest.Mocked<SupabaseProvider>;

    sessionMiddleware = new SessionMiddleware(mockSupabaseProvider);

    req = { cookies: {} };
    res = {};
    next = jest.fn();

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(sessionMiddleware).toBeDefined();
  });

  it('should call supabase.auth.setSession if both tokens are present', async () => {
    req.cookies = {
      access_token: 'test-access-token',
      refresh_token: 'test-refresh-token',
    };

    await sessionMiddleware.use(req, res, next);

    expect(setSessionMock).toHaveBeenCalledTimes(1);
    expect(setSessionMock).toHaveBeenCalledWith({
      access_token: 'test-access-token',
      refresh_token: 'test-refresh-token',
    });
    expect(next).toHaveBeenCalled();
  });

  it('should not call supabase.auth.setSession if tokens are missing', async () => {
    req.cookies = {};

    await sessionMiddleware.use(req, res, next);

    expect(setSessionMock).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();
  });

  it('should log an error if setSession returns an error', async () => {
    req.cookies = {
      access_token: 'test-access-token',
      refresh_token: 'test-refresh-token',
    };

    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    setSessionMock.mockResolvedValueOnce({
      error: new Error('Session error'),
    });

    await sessionMiddleware.use(req, res, next);

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Failed to set Supabase session: ',
      'Session error',
    );
    expect(next).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('should log a warning if no tokens found in cookies', async () => {
    const consoleWarnSpy = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => {});

    req.cookies = {};

    await sessionMiddleware.use(req, res, next);

    expect(consoleWarnSpy).toHaveBeenCalledWith('No tokens found in cookies.');
    expect(setSessionMock).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalled();

    consoleWarnSpy.mockRestore();
  });
});
