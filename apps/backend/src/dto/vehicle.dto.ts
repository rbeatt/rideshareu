import { IsNotEmpty, IsString } from 'class-validator';

export class InfoFromMakeParam {
  @IsString({ message: 'Make must be a string' })
  @IsNotEmpty({ message: 'Make cannot be empty' })
  vehicleMake: string;
}
