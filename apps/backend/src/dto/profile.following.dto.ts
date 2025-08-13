import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class FollowIdParam {
  @IsString({ message: 'ID must be of type string.' })
  @IsNotEmpty({ message: 'User ID is required.' })
  @IsUUID('4', { message: 'User ID must be a valid UUID' })
  userId: string;

  @IsString({ message: 'ID must be of type string.' })
  @IsNotEmpty({ message: 'User ID is required.' })
  @IsUUID('4', { message: 'User ID must be a valid UUID' })
  followId: string;
}
