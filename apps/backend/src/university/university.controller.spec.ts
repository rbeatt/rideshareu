import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AuthGuard } from '../auth/auth.guard';
import { UniversityData } from '../dto/university.dto';
import { UniversityController } from './university.controller';
import { UniversityService } from './university.service';

describe('UniversityController', () => {
  let controller: UniversityController;
  let mockUniversityService: Partial<UniversityService>;

  const mockUniversities = [
    { universityName: 'University A' },
    { universityName: 'University B' },
  ];

  beforeEach(async () => {
    mockUniversityService = {
      listAllUnis: jest.fn(),
      getUniversityById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UniversityController],
      providers: [
        { provide: UniversityService, useValue: mockUniversityService },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<UniversityController>(UniversityController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('listAll', () => {
    it('should return all universities on success', async () => {
      (mockUniversityService.listAllUnis as jest.Mock).mockResolvedValue(
        mockUniversities,
      );

      const result = await controller.listAll();
      expect(result).toEqual(mockUniversities);
    });

    it('should throw HttpException if listAll fails', async () => {
      const errorMessage = 'Failed to retrieve universities';
      (mockUniversityService.listAllUnis as jest.Mock).mockRejectedValue(
        new Error(errorMessage),
      );

      await expect(controller.listAll()).rejects.toThrow(
        new HttpException(errorMessage, HttpStatus.BAD_REQUEST),
      );
    });
  });

  describe('getUniversityById', () => {
    const university: UniversityData = {
      universityId: 1,
      universityName: 'University A',
    };
    it('should return universities on success', async () => {
      (mockUniversityService.getUniversityById as jest.Mock).mockResolvedValue(
        university,
      );

      const result = await controller.getUniversity({ id: 1 });
      expect(result).toEqual(university);
    });

    it('should throw HttpException if getUniversityById fails', async () => {
      (mockUniversityService.getUniversityById as jest.Mock) = jest
        .fn()
        .mockRejectedValue(new Error('Database error'));

      await expect(controller.getUniversity({ id: 1 })).rejects.toThrow(
        new HttpException(
          'Failed to fetch University',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
    it('should throw HttpException if getUniversityById returns null', async () => {
      (mockUniversityService.getUniversityById as jest.Mock) = jest
        .fn()
        .mockResolvedValue(null);

      await expect(controller.getUniversity({ id: 1 })).rejects.toThrow(
        new HttpException(
          'Failed to fetch University',
          HttpStatus.INTERNAL_SERVER_ERROR,
        ),
      );
    });
  });
});
