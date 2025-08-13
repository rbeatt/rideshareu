import { validateWithPipe } from '../../test/utils';
import { InfoFromMakeParam } from './vehicle.dto';

describe('Vehicle DTOs', () => {
  describe('InfoFromMakeParam', () => {
    it('should pass validation pipe with correct data', async () => {
      const infoFromMakeParam = { vehicleMake: 'Toyota' };

      const result = await validateWithPipe(
        infoFromMakeParam,
        InfoFromMakeParam,
      );
      expect(result).toBeInstanceOf(InfoFromMakeParam);
      expect(result.vehicleMake).toBe('Toyota');
    });

    it('should fail validation pipe with empty vehicleMake', async () => {
      const infoFromMakeParam = { vehicleMake: '' };

      const errors = await validateWithPipe(
        infoFromMakeParam,
        InfoFromMakeParam,
      );
      expect(errors).toContain('Make cannot be empty');
    });

    it('should fail validation pipe with non-string vehicleMake', async () => {
      const infoFromMakeParam = { vehicleMake: 123 };

      const errors = await validateWithPipe(
        infoFromMakeParam,
        InfoFromMakeParam,
      );
      expect(errors).toContain('Make must be a string');
    });
  });
});
