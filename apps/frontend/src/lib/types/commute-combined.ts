import { RecurringDays } from '@lib/types/commute';
import { CommuteStatus } from './commute-status';
import { CommuteType } from './commute-type';
import { Cost } from './cost';
import { StartLocation } from './location';
import { University } from './university';
import { UserProfile } from './user-profile';
import { Vehicle } from './vehicle';

export interface CommuteDetails {
  commuteId: number;
  createdAt: string;
  userProfile: UserProfile;
  startLocation: StartLocation;
  transportMode: CommuteType;
  availableSeats: number;
  maxSeats: number;
  departureDateTime: string;
  commuteStatus: CommuteStatus;
  description: string;
  vehicle: Vehicle;
  universities: University;
  cost?: Cost;
  recurringDays: RecurringDays[];
}
