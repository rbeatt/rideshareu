import { Test, TestingModule } from '@nestjs/testing';
import { CommuteService } from '../commute/commute.service';
import { JoinRequestStatus, JoinRequestType } from '../dto/join-request.dto';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { JoinRequestService } from './join-request.service';

const mockSupabase = {
  from: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  insert: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  single: jest.fn().mockReturnThis(),
};

const mockSupabaseProvider = {
  getClient: () => mockSupabase,
};

const mockCommuteService = {
  isCommuteInStatus: jest.fn(),
};

describe('JoinRequestService', () => {
  let service: JoinRequestService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JoinRequestService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
        { provide: CommuteService, useValue: mockCommuteService },
      ],
    }).compile();

    service = module.get<JoinRequestService>(JoinRequestService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getJoinRequests', () => {
    it('should fetch participant join requests successfully', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: [{ request_id: 123, commute_id: 'abc123' }],
          error: null,
        }),
      });

      const result = await service.getJoinRequests(
        'test-user',
        JoinRequestType.PARTICIPANT,
      );

      expect(mockSupabase.from).toHaveBeenCalledWith('join_requests');
      expect(mockSupabase.select).toHaveBeenCalledWith(
        expect.stringContaining('commute_id'),
      );
      expect(result).toEqual(
        expect.arrayContaining([expect.objectContaining({ requestId: 123 })]),
      );
    });

    it('should throw error if Supabase returns an error', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: null,
          error: { message: 'Some error' },
        }),
      });

      await expect(
        service.getJoinRequests('test-user', JoinRequestType.PARTICIPANT),
      ).rejects.toThrow('Failed to retrieve participant join requests');
    });
  });

  describe('createJoinRequest', () => {
    it('should create a join request when not existing and commute is valid', async () => {
      jest.spyOn(service, 'joinRequestExists').mockResolvedValueOnce(false);
      mockCommuteService.isCommuteInStatus.mockResolvedValueOnce(true);

      mockSupabase.insert.mockReturnValueOnce({
        select: jest.fn().mockResolvedValueOnce({
          data: [{ request_id: 1, commute_id: 1, user_id: 'userId' }],
          error: null,
        }),
      });

      const result = await service.createJoinRequest('userId', 1);
      expect(result.requestId).toBe(1);
    });

    it('should throw conflict if join request exists', async () => {
      jest.spyOn(service, 'joinRequestExists').mockResolvedValueOnce(true);
      await expect(service.createJoinRequest('userId', 1)).rejects.toThrow(
        'Join request already exists',
      );
    });

    it('should throw if commute has already started or been cancelled', async () => {
      jest.spyOn(service, 'joinRequestExists').mockResolvedValueOnce(false);
      mockCommuteService.isCommuteInStatus.mockResolvedValueOnce(false);
      await expect(service.createJoinRequest('userId', 1)).rejects.toThrow(
        'This commute is no longer available because it has already started or been cancelled.',
      );
    });

    it('should throw if Supabase insert fails', async () => {
      jest.spyOn(service, 'joinRequestExists').mockResolvedValueOnce(false);
      mockCommuteService.isCommuteInStatus.mockResolvedValueOnce(true);

      mockSupabase.insert.mockReturnValueOnce({
        select: jest.fn().mockResolvedValueOnce({
          data: null,
          error: { message: 'Insert error' },
        }),
      });

      await expect(service.createJoinRequest('userId', 1)).rejects.toThrow(
        'Could not create join request',
      );
    });
  });

  describe('changeRequestStatus', () => {
    it('should update the request status successfully', async () => {
      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: [
            { request_id: 42, request_status: JoinRequestStatus.APPROVED },
          ],
          error: null,
        }),
      });

      const result = await service.changeRequestStatus(
        42,
        JoinRequestStatus.APPROVED,
      );
      expect(result).toEqual([
        { request_id: 42, request_status: JoinRequestStatus.APPROVED },
      ]);
    });

    it('should throw if update fails', async () => {
      mockSupabase.update.mockReturnValueOnce({
        eq: jest.fn().mockResolvedValueOnce({
          data: null,
          error: { message: 'Update error' },
        }),
      });

      await expect(
        service.changeRequestStatus(1, JoinRequestStatus.APPROVED),
      ).rejects.toThrow('Failed to change request status to Approved');
    });
  });

  describe('joinRequestExists', () => {
    it('should return true if count > 0', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValueOnce({
            count: 2,
            error: null,
          }),
        }),
      });

      const result = await service.joinRequestExists('userId', 1);
      expect(result).toBe(true);
    });

    it('should return false if count = 0', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValueOnce({
            count: 0,
            error: null,
          }),
        }),
      });

      const result = await service.joinRequestExists('userId', 1);
      expect(result).toBe(false);
    });

    it('should throw if error is returned', async () => {
      mockSupabase.select.mockReturnValueOnce({
        eq: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValueOnce({
            count: null,
            error: { message: 'Select error' },
          }),
        }),
      });

      await expect(service.joinRequestExists('userId', 1)).rejects.toThrow(
        'Failed to check join request existence',
      );
    });
  });
});
