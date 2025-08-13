import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsUUID } from 'class-validator';

export class CreateFavouriteCommuteDto {
  @ApiProperty({
    description: 'The UUID of the user who is favouriting the commute',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'The ID of the commute to be added to favourites',
    example: 100,
  })
  @IsNumber()
  @IsNotEmpty()
  commuteId: number;
}

export class DeleteFavouriteCommuteDto {
  @ApiProperty({
    description: 'The UUID of the user deleting the favourite commute',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsUUID()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'The ID of the commute to be removed from favourites',
    example: 100,
  })
  @IsNumber()
  @IsNotEmpty()
  commuteId: number;
}
