import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class UpdateUserProfileData {
  @IsString({ message: 'first name must be a string' })
  @IsNotEmpty({ message: 'first name cannot be empty' })
  firstName: string;

  @IsString({ message: 'last name must be a string' })
  @IsNotEmpty({ message: 'last name cannot be empty' })
  lastName: string;

  @IsNotEmpty({ message: 'ID is required.' })
  @IsInt({ message: 'ID must be of type int.' })
  @Min(1, { message: 'ID must be a positive integer' })
  vehicleId: number;

  @IsNotEmpty({ message: 'ID is required.' })
  @IsInt({ message: 'ID must be of type int.' })
  @Min(1, { message: 'ID must be a positive integer' })
  universityId: number;

  @IsString({ message: 'emergency first name must be a string' })
  @IsOptional()
  emergencyFirstName: string;

  @IsString({ message: 'emergency last name must be a string' })
  @IsOptional()
  emergencyLastName: string;

  @IsString({ message: 'emergency email name must be a string' })
  @IsOptional()
  emergencyEmail: string;
}

export class UpdateProfileBody extends UpdateUserProfileData {
  @IsString()
  @IsUUID()
  userId: string;
}

export class UserProfileData {
  userId: string;
  firstName: string;
  lastName: string;
  vehicleId: number;
  vehicles: VehicleMake[];
  universityId: string;
  emergencyFirstName?: string;
  emergencyLastName?: string;
  emergencyEmail?: string;
  avatar?: string;
}

export class VehicleMake {
  make: string;
}
