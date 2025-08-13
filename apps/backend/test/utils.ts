import { ValidationPipe } from '@nestjs/common';

export async function validateWithPipe(dto: any, metatype: any): Promise<any> {
  const validationPipe = new ValidationPipe({
    transform: true,
    whitelist: true,
  });
  try {
    return await validationPipe.transform(dto, {
      metatype,
      type: 'body',
    } as any);
  } catch (error) {
    return error.getResponse().message;
  }
}
