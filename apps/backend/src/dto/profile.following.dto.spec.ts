import { validate } from 'class-validator';
import { validateWithPipe } from '../../test/utils';
import { FollowIdParam } from './profile.following.dto';

describe('FollowIdParam DTO', () => {
  it('should validate a correct FollowIdParam', async () => {
    const followIdParam = new FollowIdParam();
    followIdParam.userId = 'a06169ee-4aaa-419a-aaf8-3fa09162b92c';
    followIdParam.followId = 'b6a3f0cc-8d5b-4d1c-9df6-2c5b60b6e441';

    const errors = await validate(followIdParam);
    expect(errors.length).toBe(0);
  });

  it('should fail validation for non-UUID userId', async () => {
    const followIdParam = new FollowIdParam();
    followIdParam.userId = 'not-a-uuid';
    followIdParam.followId = 'b6a3f0cc-8d5b-4d1c-9df6-2c5b60b6e441';

    const errors = await validate(followIdParam);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isUuid');
  });

  it('should fail validation for non-UUID followId', async () => {
    const followIdParam = new FollowIdParam();
    followIdParam.userId = 'a06169ee-4aaa-419a-aaf8-3fa09162b92c';
    followIdParam.followId = 'not-a-uuid';

    const errors = await validate(followIdParam);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isUuid');
  });

  it('should fail validation for empty userId', async () => {
    const followIdParam = new FollowIdParam();
    followIdParam.userId = '';
    followIdParam.followId = 'b6a3f0cc-8d5b-4d1c-9df6-2c5b60b6e441';

    const errors = await validate(followIdParam);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isNotEmpty');
  });

  it('should fail validation for empty followId', async () => {
    const followIdParam = new FollowIdParam();
    followIdParam.userId = 'a06169ee-4aaa-419a-aaf8-3fa09162b92c';
    followIdParam.followId = '';

    const errors = await validate(followIdParam);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].constraints).toHaveProperty('isNotEmpty');
  });

  it('should pass validation pipe with correct data', async () => {
    const followIdParam = {
      userId: 'a06169ee-4aaa-419a-aaf8-3fa09162b92c',
      followId: 'b6a3f0cc-8d5b-4d1c-9df6-2c5b60b6e441',
    };

    const result = await validateWithPipe(followIdParam, FollowIdParam);
    expect(result).toBeInstanceOf(FollowIdParam);
    expect(result.userId).toBe(followIdParam.userId);
    expect(result.followId).toBe(followIdParam.followId);
  });

  it('should fail validation pipe with non-UUID userId', async () => {
    const followIdParam = {
      userId: 'not-a-uuid',
      followId: 'b6a3f0cc-8d5b-4d1c-9df6-2c5b60b6e441',
    };

    const errors = await validateWithPipe(followIdParam, FollowIdParam);
    expect(errors).toContain('User ID must be a valid UUID');
  });

  it('should fail validation pipe with non-UUID followId', async () => {
    const followIdParam = {
      userId: 'a06169ee-4aaa-419a-aaf8-3fa09162b92c',
      followId: 'not-a-uuid',
    };

    const errors = await validateWithPipe(followIdParam, FollowIdParam);
    expect(errors).toContain('User ID must be a valid UUID');
  });

  it('should fail validation pipe with empty userId', async () => {
    const followIdParam = {
      userId: '',
      followId: 'b6a3f0cc-8d5b-4d1c-9df6-2c5b60b6e441',
    };

    const errors = await validateWithPipe(followIdParam, FollowIdParam);
    expect(errors).toContain('User ID is required.');
  });

  it('should fail validation pipe with empty followId', async () => {
    const followIdParam = {
      userId: 'a06169ee-4aaa-419a-aaf8-3fa09162b92c',
      followId: '',
    };

    const errors = await validateWithPipe(followIdParam, FollowIdParam);
    expect(errors).toContain('User ID is required.');
  });
});
