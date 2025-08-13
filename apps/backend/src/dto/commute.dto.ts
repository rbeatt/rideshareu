import { PartialType } from '@nestjs/swagger';
import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { University, Vehicle } from './commutecombined.dto';
import { StartLocation } from './location.dto';

export enum RecurringDays {
  MON = 'Mon',
  TUE = 'Tue',
  WED = 'Wed',
  THU = 'Thu',
  FRI = 'Fri',
}

export enum TransportMode {
  CAR = 'Car',
  CYCLING = 'Cycling',
  PUBLIC_TRANSPORT = 'Public Transport',
  WALKING = 'Walking',
}

export enum CommuteStatus {
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
  NOT_STARTED = 'Not Started',
}

export class CommuteData {
  commuteId: number;
  createdAt: string;
  userId: string;
  startLocationId: number;
  transportMode: TransportMode;
  availableSeats: number;
  maxSeats: number;
  departureDateTime: string;
  commuteStatus: CommuteStatus;
  vehicleId: number;
  description?: string;
  universityId: number;
  recurringDays: RecurringDays[];
  startLocations?: StartLocation;
  universities?: University;
  vehicles?: Vehicle;
}

export class CommuteCreate {
  @IsString()
  userId: string;

  @IsNumber()
  @IsInt()
  startLocationId: number;

  @IsEnum(TransportMode, {
    message:
      'transportMode must be one of the following values: Car, Cycling, Public Transport, Walking',
  })
  transportMode: TransportMode;

  @IsNumber()
  @Min(1)
  availableSeats: number;

  @IsNumber()
  @Min(1)
  maxSeats: number;

  @IsDateString()
  departureDateTime: string;

  @IsEnum(CommuteStatus, {
    message:
      'commuteStatus must be one of the following values: In Progress, Completed, Cancelled, Not Started',
  })
  commuteStatus: CommuteStatus;

  @IsNumber()
  @IsInt()
  vehicleId: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNumber()
  @IsInt()
  universityId: number;

  @IsArray({ message: 'recurringDays must be an array' })
  @IsEnum(RecurringDays, {
    each: true,
    message: 'Each value must be a valid RecurringDays enum value',
  })
  recurringDays: RecurringDays[];
}

export class CommuteUpdate extends PartialType(CommuteCreate) {}
