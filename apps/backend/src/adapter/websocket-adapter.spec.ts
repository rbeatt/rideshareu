import { INestApplicationContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions } from 'socket.io';
import { WebSocketAdapter } from './websocket-adapter';

describe('WebSocketAdapter', () => {
  let adapter: WebSocketAdapter;
  let mockApp: Partial<INestApplicationContext>;
  let mockConfigService: Partial<ConfigService>;
  const FRONTEND_URL = 'http://example.com';

  beforeEach(() => {
    mockConfigService = {
      get: jest.fn().mockImplementation((key: string) => {
        if (key === 'FRONTEND_URL') {
          return FRONTEND_URL;
        }
        return undefined;
      }),
    };

    mockApp = {
      get: jest.fn().mockImplementation((token) => {
        if (token === ConfigService) {
          return mockConfigService;
        }
        return undefined;
      }),
    };

    adapter = new WebSocketAdapter(mockApp as INestApplicationContext);
  });

  it('should add cors options from config when creating the server', () => {
    const superCreateIOServerSpy = jest
      .spyOn(IoAdapter.prototype, 'createIOServer')
      .mockImplementation((port: number, options?: ServerOptions) => {
        return options;
      });

    const port = 3001;
    const serverOptions = adapter.createIOServer(port);

    expect(mockApp.get).toHaveBeenCalledWith(ConfigService);
    expect(mockConfigService.get).toHaveBeenCalledWith('FRONTEND_URL');

    expect(serverOptions).toHaveProperty('cors');
    expect(serverOptions.cors).toEqual({
      origin: FRONTEND_URL,
      credentials: true,
    });

    superCreateIOServerSpy.mockRestore();
  });
});
