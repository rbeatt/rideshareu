import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export enum JoinRequestType {
  ORGANISER = 'organiser',
  PARTICIPANT = 'participant',
}

export enum JoinRequestStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  CANCELLED = 'Cancelled',
  EXPIRED = 'Expired',
}

export class CreateJoinRequestBody {
  @IsUUID('4', { message: 'userId must be a valid UUID' })
  @IsNotEmpty({ message: 'userId cannot be empty' })
  userId: string;

  @IsNotEmpty({ message: 'ID is required.' })
  @IsInt({ message: 'ID must be of type int.' })
  @Min(1, { message: 'ID must be a positive integer' })
  commuteId: number;
}

export class GetJoinRequestsQuery {
  @IsOptional()
  @IsEnum(JoinRequestType, {
    message: 'role must be either "organiser" or "participant"',
  })
  role?: JoinRequestType;

  @IsString({ message: 'userId must be a string' })
  @IsNotEmpty({ message: 'userId cannot be empty' })
  userId: string;
}

export class ChangeJoinRequestStatusBody {
  @IsEnum(JoinRequestStatus, {
    message: 'status must be a valid JoinRequestStatus',
  })
  @IsNotEmpty({ message: 'status cannot be empty' })
  status: JoinRequestStatus;
}
