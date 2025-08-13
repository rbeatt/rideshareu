import { validate } from 'class-validator';
import { validateWithPipe } from '../../test/utils';
import { IdParam, UserIdParam } from './common.dto';

describe('Common DTOs', () => {
  describe('IdParam', () => {
    it('should validate a correct IdParam', async () => {
      const idParam = new IdParam();
      idParam.id = 1;

      const errors = await validate(idParam);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for non-integer id', async () => {
      const idParam = new IdParam();
      (idParam as any).id = 'not-a-number';

      const errors = await validate(idParam);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isInt');
    });

    it('should fail validation for negative id', async () => {
      const idParam = new IdParam();
      idParam.id = -1;

      const errors = await validate(idParam);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('min');
    });

    it('should pass validation pipe with correct data', async () => {
      const idParam = { id: 1 };

      const result = await validateWithPipe(idParam, IdParam);
      expect(result).toBeInstanceOf(IdParam);
      expect(result.id).toBe(1);
    });

    it('should fail validation pipe with non-integer id', async () => {
      const idParam = { id: 'not-a-number' };

      const errors = await validateWithPipe(idParam, IdParam);
      expect(errors).toContain('ID must be of type int.');
    });

    it('should fail validation pipe with negative id', async () => {
      const idParam = { id: -1 };

      const errors = await validateWithPipe(idParam, IdParam);
      expect(errors).toContain('ID must be a positive integer');
    });
  });

  describe('UserIdParam', () => {
    it('should validate a correct UserIdParam', async () => {
      const userIdParam = new UserIdParam();
      userIdParam.userId = 'a06169ee-4aaa-419a-aaf8-3fa09162b92c';

      const errors = await validate(userIdParam);
      expect(errors.length).toBe(0);
    });

    it('should fail validation for non-UUID userId', async () => {
      const userIdParam = new UserIdParam();
      userIdParam.userId = 'not-a-uuid';

      const errors = await validate(userIdParam);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isUuid');
    });

    it('should fail validation for empty userId', async () => {
      const userIdParam = new UserIdParam();
      userIdParam.userId = '';

      const errors = await validate(userIdParam);
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0].constraints).toHaveProperty('isNotEmpty');
    });
  });
});
