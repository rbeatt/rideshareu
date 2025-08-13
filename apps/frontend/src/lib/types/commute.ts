import { CommuteStatus } from './commute-status';
import { CommuteType } from './commute-type';

export interface Commute {
  commuteId: number;
  createdAt: string;
  userId: string;
  startLocationId: number;
  transportMode: CommuteType;
  availableSeats: number;
  maxSeats: number;
  departureDateTime: string;
  commuteStatus: CommuteStatus;
  vehicleId: number;
  description: string;
  universityId: number;
}
export interface CommuteCreate {
  userId: string;
  startLocationId: number | null;
  transportMode: CommuteType | null;
  availableSeats: number;
  maxSeats: number;
  departureDateTime: string;
  commuteStatus: CommuteStatus;
  vehicleId: number | null;
  description: string;
  universityId: number;
  recurringDays: RecurringDays[];
}
export interface CommuteUpdate {
  commuteStatus: CommuteStatus;
  startLocationId: number;
  availableSeats: number;
  maxSeats: number;
  departureDateTime: string;
  description: string;
  recurringDays: RecurringDays[];
}

export enum RecurringDays {
  MON = 'Mon',
  TUE = 'Tue',
  WED = 'Wed',
  THU = 'Thu',
  FRI = 'Fri',
}
