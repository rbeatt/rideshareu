import { Test, TestingModule } from '@nestjs/testing';
import { JoinRequestStatus, JoinRequestType } from '../dto/join-request.dto';
import { JoinRequestController } from './join-request.controller';
import { JoinRequestService } from './join-request.service';

describe('JoinRequestController', () => {
  let controller: JoinRequestController;
  let service: JoinRequestService;

  const mockJoinRequestService = {
    createJoinRequest: jest.fn(),
    getJoinRequests: jest.fn(),
    changeRequestStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JoinRequestController],
      providers: [
        {
          provide: JoinRequestService,
          useValue: mockJoinRequestService,
        },
      ],
    }).compile();

    controller = module.get<JoinRequestController>(JoinRequestController);
    service = module.get<JoinRequestService>(JoinRequestService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createJoinRequest', () => {
    it('should call service.createJoinRequest with correct arguments', async () => {
      mockJoinRequestService.createJoinRequest.mockResolvedValueOnce({
        requestId: 123,
      });

      const result = await controller.createJoinRequest({
        userId: 'testUser',
        commuteId: 1,
      });

      expect(service.createJoinRequest).toHaveBeenCalledWith('testUser', 1);
      expect(result).toEqual({ requestId: 123 });
    });
  });

  describe('getJoinRequests', () => {
    it('should call service.getJoinRequests with correct arguments', async () => {
      const mockData = [{ requestId: 1 }, { requestId: 2 }];
      mockJoinRequestService.getJoinRequests.mockResolvedValueOnce(mockData);

      const result = await controller.getJoinRequests({
        role: JoinRequestType.PARTICIPANT,
        userId: 'testUser',
      });

      expect(service.getJoinRequests).toHaveBeenCalledWith(
        'testUser',
        JoinRequestType.PARTICIPANT,
      );
      expect(result).toEqual(mockData);
    });
  });

  describe('changeRequestStatus', () => {
    it('should call service.changeRequestStatus with correct arguments', async () => {
      mockJoinRequestService.changeRequestStatus.mockResolvedValueOnce({
        request_id: 42,
        request_status: JoinRequestStatus.APPROVED,
      });

      const result = await controller.changeRequestStatus(
        {
          id: 42,
        },
        {
          status: JoinRequestStatus.APPROVED,
        },
      );

      expect(service.changeRequestStatus).toHaveBeenCalledWith(
        42,
        JoinRequestStatus.APPROVED,
      );
      expect(result).toEqual({
        request_id: 42,
        request_status: JoinRequestStatus.APPROVED,
      });
    });
  });
});
