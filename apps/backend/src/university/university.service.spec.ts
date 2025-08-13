import { HttpException, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseProvider } from '../supabase/supabase.provider';
import { UniversityService } from './university.service';

describe('UniversityService', () => {
  let service: UniversityService;
  let mockSupabase: any;

  const mockUniversityData = [
    { universityName: 'University A' },
    { universityName: 'University B' },
  ];

  beforeEach(async () => {
    mockSupabase = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
    };

    const mockSupabaseProvider = {
      getClient: () => mockSupabase,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UniversityService,
        { provide: SupabaseProvider, useValue: mockSupabaseProvider },
      ],
    }).compile();

    service = module.get<UniversityService>(UniversityService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('listAllUnis', () => {
    it('should retrieve all universities successfully', async () => {
      mockSupabase.select.mockResolvedValue({
        data: mockUniversityData,
        error: null,
      });

      const result = await service.listAllUnis();
      expect(result).toEqual(mockUniversityData);
      expect(mockSupabase.from).toHaveBeenCalledWith('universities');
      expect(mockSupabase.select).toHaveBeenCalledWith(
        'university_id,university_name',
      );
    });

    it('should throw an exception if university retrieval fails', async () => {
      mockSupabase.select.mockResolvedValue({
        data: null,
        error: { code: '400', message: 'Retrieval failed' },
      });

      await expect(service.listAllUnis()).rejects.toThrow(
        new HttpException(
          'Failed to retrieve universities with error: 400: Retrieval failed',
          400,
        ),
      );
    });

    it('should throw an exception if no universities are found', async () => {
      mockSupabase.select.mockResolvedValue({
        data: null,
        error: null,
      });

      await expect(service.listAllUnis()).rejects.toThrow(
        new HttpException('universities not found', HttpStatus.NOT_FOUND),
      );
    });
  });

  describe('getUniversityById', () => {
    it('should retrieve a university by id successfully', async () => {
      const mockUniversity = {
        university_id: 1,
        university_name: 'University A',
      };
      mockSupabase.select.mockReturnThis();
      mockSupabase.eq = jest.fn().mockReturnThis();
      mockSupabase.single = jest.fn().mockResolvedValue({
        data: [mockUniversity],
        error: null,
      });

      const result = await service.getUniversityById(1);
      expect(result).toEqual({
        universityId: 1,
        universityName: 'University A',
      });
      expect(mockSupabase.from).toHaveBeenCalledWith('universities');
      expect(mockSupabase.select).toHaveBeenCalledWith('*');
      expect(mockSupabase.eq).toHaveBeenCalledWith('university_id', 1);
      expect(mockSupabase.single).toHaveBeenCalled();
    });

    it('should throw an exception if university retrieval fails', async () => {
      mockSupabase.select.mockReturnThis();
      mockSupabase.eq = jest.fn().mockReturnThis();
      mockSupabase.single = jest.fn().mockResolvedValue({
        data: null,
        error: { code: '400', message: 'Retrieval failed' },
      });

      await expect(service.getUniversityById(1)).rejects.toThrow(
        new HttpException(
          'Unable to retreive university with error: 400: Retrieval failed',
          400,
        ),
      );
    });

    it('should throw an exception if university is not found', async () => {
      mockSupabase.select.mockReturnThis();
      mockSupabase.eq = jest.fn().mockReturnThis();
      mockSupabase.single = jest.fn().mockResolvedValue({
        data: null,
        error: null,
      });

      await expect(service.getUniversityById(999)).rejects.toThrow(
        new HttpException('universities not found', HttpStatus.NOT_FOUND),
      );
    });
  });
});
