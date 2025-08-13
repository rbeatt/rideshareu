export interface Vehicle {
  vehicleId: number;
  make: string;
  model: string;
  description: string;
  fuelCostId: number;
  transmission: Transmission;
  fuelEfficiency: number;
}

export interface VehicleMake {
  make: string;
}

export enum Transmission {
  MANUAL = 'manual',
  AUTOMATIC = 'automatic',
}
