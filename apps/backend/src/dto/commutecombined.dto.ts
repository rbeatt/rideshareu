import { CommuteStatus, RecurringDays, TransportMode } from './commute.dto';

export class StartLocation {
  locationId?: number;
  locationName?: string;
  coordinates?: string;
}

export class University {
  universityId: number;
  universityName: string;
  coordinates?: string;
}

export class UserProfileData {
  userId: string;
  firstName: string;
  lastName: string;
  avatar: string;
}

export class FuelCost {
  fuelCostId?: number;
  fuelType?: string;
  engineSizeMin?: number;
  engineSizeMax?: number;
  ratePerMile: number;
}

export class Vehicle {
  vehicleId: number;
  make: string;
  model: string;
  description: string;
  fuelCost?: FuelCost;
  transmission: Transmission;
  engineCapacity: number;
}

export class CommuteDetails {
  commuteId: number;
  createdAt: string;
  userProfile: UserProfileData;
  startLocation: StartLocation;
  transportMode: TransportMode;
  availableSeats: number;
  maxSeats: number;
  departureDateTime: string;
  commuteStatus: CommuteStatus;
  description?: string;
  vehicle: Vehicle;
  universities: University;
  cost?: CostData;
  recurringDays: RecurringDays[];
}

export class CostData {
  commuteId?: number;
  costPerPerson?: number;
  calculateDistance?: number;
  fuelCostId?: number;
}

export class CommuteCostData {
  commuteId: number;
  startLocation: StartLocation;
  transportMode: TransportMode;
  vehicle: Vehicle;
  universities: University;
}

export enum Transmission {
  MANUAL = 'manual',
  AUTOMATIC = 'automatic',
}
