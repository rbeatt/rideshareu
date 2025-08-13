import { validate } from 'class-validator';
import { validateWithPipe } from '../../test/utils';
import {
  ChangeJoinRequestStatusBody,
  CreateJoinRequestBody,
  GetJoinRequestsQuery,
  JoinRequestStatus,
  JoinRequestType,
} from './join-request.dto';

describe('Join Request DTOs', () => {
  describe('CreateJoinRequestBody', () => {
    it('should pass validation pipe with correct data', async () => {
      const createJoinRequestBody = {
        userId: 'a06169ee-4aaa-419a-aaf8-3fa09162b92c',
        commuteId: 1,
      };

      const result = await validateWithPipe(
        createJoinRequestBody,
        CreateJoinRequestBody,
      );
      expect(result).toBeInstanceOf(CreateJoinRequestBody);
      expect(result).toEqual(createJoinRequestBody);
    });

    it('should fail validation pipe with non-UUID userId', async () => {
      const createJoinRequestBody = {
        userId: 'not-a-uuid',
        commuteId: 1,
      };

      const errors = await validateWithPipe(
        createJoinRequestBody,
        CreateJoinRequestBody,
      );
      expect(errors).toContain('userId must be a valid UUID');
    });

    it('should fail validation pipe with non-integer commuteId', async () => {
      const createJoinRequestBody = {
        userId: '123e4567-e89b-12d3-a456-426614174000',
        commuteId: 'not-a-number',
      };

      const errors = await validateWithPipe(
        createJoinRequestBody,
        CreateJoinRequestBody,
      );
      expect(errors).toContain('ID must be of type int.');
    });

    it('should validate a correct CreateJoinRequestBody', async () => {
      const createJoinRequestBody = new CreateJoinRequestBody();
      createJoinRequestBody.userId = 'a06169ee-4aaa-419a-aaf8-3fa09162b92c';
      createJoinRequestBody.commuteId = 1;

      const errors = await validate(createJoinRequestBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for non-UUID userId', async () => {
      const createJoinRequestBody = new CreateJoinRequestBody();
      createJoinRequestBody.userId = 'not-a-uuid';
      createJoinRequestBody.commuteId = 1;

      const errors = await validate(createJoinRequestBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isUuid');
    });

    it('should fail validation for non-integer commuteId', async () => {
      const createJoinRequestBody = new CreateJoinRequestBody();
      createJoinRequestBody.userId = 'a06169ee-4aaa-419a-aaf8-3fa09162b92c';
      (createJoinRequestBody as any).commuteId = 'not-a-number';

      const errors = await validate(createJoinRequestBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isInt');
    });
  });

  describe('GetJoinRequestsQuery', () => {
    it('should pass validation pipe with correct data', async () => {
      const getJoinRequestsQuery = {
        role: JoinRequestType.ORGANISER,
        userId: '123e4567-e89b-12d3-a456-426614174000',
      };

      const result = await validateWithPipe(
        getJoinRequestsQuery,
        GetJoinRequestsQuery,
      );
      expect(result).toBeInstanceOf(GetJoinRequestsQuery);
      expect(result).toEqual(getJoinRequestsQuery);
    });

    it('should fail validation pipe with invalid role', async () => {
      const getJoinRequestsQuery = {
        role: 'invalid-role',
        userId: 'a06169ee-4aaa-419a-aaf8-3fa09162b92c',
      };

      const errors = await validateWithPipe(
        getJoinRequestsQuery,
        GetJoinRequestsQuery,
      );
      expect(errors).toContain(
        'role must be either "organiser" or "participant"',
      );
    });

    it('should fail validation pipe with empty userId', async () => {
      const getJoinRequestsQuery = {
        role: JoinRequestType.PARTICIPANT,
        userId: '',
      };

      const errors = await validateWithPipe(
        getJoinRequestsQuery,
        GetJoinRequestsQuery,
      );
      expect(errors).toContain('userId cannot be empty');
    });

    it('should validate a correct GetJoinRequestsQuery', async () => {
      const getJoinRequestsQuery = new GetJoinRequestsQuery();
      getJoinRequestsQuery.role = JoinRequestType.ORGANISER;
      getJoinRequestsQuery.userId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(getJoinRequestsQuery);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for invalid role', async () => {
      const getJoinRequestsQuery = new GetJoinRequestsQuery();
      getJoinRequestsQuery.role = 'invalid-role' as JoinRequestType;
      getJoinRequestsQuery.userId = '123e4567-e89b-12d3-a456-426614174000';

      const errors = await validate(getJoinRequestsQuery);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should fail validation for empty userId', async () => {
      const getJoinRequestsQuery = new GetJoinRequestsQuery();
      getJoinRequestsQuery.role = JoinRequestType.PARTICIPANT;
      getJoinRequestsQuery.userId = '';

      const errors = await validate(getJoinRequestsQuery);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });
  });

  describe('ChangeJoinRequestStatusBody', () => {
    it('should pass validation pipe with correct data', async () => {
      const changeJoinRequestStatusBody = {
        status: JoinRequestStatus.APPROVED,
      };

      const result = await validateWithPipe(
        changeJoinRequestStatusBody,
        ChangeJoinRequestStatusBody,
      );
      expect(result).toBeInstanceOf(ChangeJoinRequestStatusBody);
      expect(result).toEqual(changeJoinRequestStatusBody);
    });

    it('should fail validation pipe with invalid status', async () => {
      const changeJoinRequestStatusBody = {
        status: 'invalid-status',
      };

      const errors = await validateWithPipe(
        changeJoinRequestStatusBody,
        ChangeJoinRequestStatusBody,
      );
      expect(errors).toContain('status must be a valid JoinRequestStatus');
    });

    it('should fail validation pipe with empty status', async () => {
      const changeJoinRequestStatusBody = {
        status: '',
      };

      const errors = await validateWithPipe(
        changeJoinRequestStatusBody,
        ChangeJoinRequestStatusBody,
      );
      expect(errors).toContain('status cannot be empty');
    });
    it('should validate a correct ChangeJoinRequestStatusBody', async () => {
      const changeJoinRequestStatusBody = new ChangeJoinRequestStatusBody();
      changeJoinRequestStatusBody.status = JoinRequestStatus.APPROVED;

      const errors = await validate(changeJoinRequestStatusBody);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for invalid status', async () => {
      const changeJoinRequestStatusBody = new ChangeJoinRequestStatusBody();
      changeJoinRequestStatusBody.status =
        'invalid-status' as JoinRequestStatus;

      const errors = await validate(changeJoinRequestStatusBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should fail validation for empty status', async () => {
      const changeJoinRequestStatusBody = new ChangeJoinRequestStatusBody();
      changeJoinRequestStatusBody.status = '' as JoinRequestStatus;

      const errors = await validate(changeJoinRequestStatusBody);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });
  });
});
