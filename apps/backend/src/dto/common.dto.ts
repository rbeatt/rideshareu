import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, IsUUID, Min } from 'class-validator';

export class IdParam {
  @IsNotEmpty({ message: 'ID is required.' })
  @IsInt({ message: 'ID must be of type int.' })
  @Min(1, { message: 'ID must be a positive integer' })
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  id: number;
}

export class UserIdParam {
  @IsString({ message: 'ID must be of type string.' })
  @IsNotEmpty({ message: 'User ID is required.' })
  @IsUUID('4', { message: 'User ID must be a valid UUID' })
  userId: string;
}
