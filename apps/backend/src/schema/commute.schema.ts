export const CREATE_COMMUTE_SCHEMA = {
  commuteId: 'commute_id',
  createdAt: 'created_at',
  transportMode: 'transport_mode',
  availableSeats: 'available_seats',
  maxSeats: 'max_seats',
  departureDateTime: 'departure_date_time',
  commuteStatus: 'commute_status',
  description: 'description',
  recurringDays: 'recurring_days',
  startLocation: {
    locationId: 'start_locations.location_id',
    locationName: 'start_locations.location_name',
    coordinates: 'start_locations.coordinates',
  },
  universities: {
    universityId: 'universities.university_id',
    universityName: 'universities.university_name',
    coordinates: 'universities.coordinates',
  },
  vehicle: {
    vehicleId: 'vehicles.vehicle_id',
    make: 'vehicles.make',
    model: 'vehicles.model',
    description: 'vehicles.description',
    transmission: 'vehicles.transmission',
    engineCapacity: 'vehicles.engine_capacity',
    fuelCost: {
      fuelCostId: 'vehicles.fuel_costs.fuel_cost_id',
      ratePerMile: 'vehicles.fuel_costs.rate_per_mile',
    },
  },
};

export const COMMUTE_BY_ID_SCHEMA = {
  commuteId: 'commute_id',
  createdAt: 'created_at',
  userId: 'user_id',
  startLocationId: 'start_location_id',
  transportMode: 'transport_mode',
  availableSeats: 'available_seats',
  maxSeats: 'max_seats',
  departureDateTime: 'departure_date_time',
  commuteStatus: 'commute_status',
  description: 'description',
  universityId: 'university_id',
  vehicleId: 'vehicle_id',
  recurringDays: 'recurring_days',
};

export const COMMUTES_COMBINED_SCHEMA = {
  commuteId: 'commute_id',
  createdAt: 'created_at',
  transportMode: 'transport_mode',
  availableSeats: 'available_seats',
  maxSeats: 'max_seats',
  departureDateTime: 'departure_date_time',
  commuteStatus: 'commute_status',
  description: 'description',
  recurringDays: 'recurring_days',
  userProfile: {
    userId: 'user_profiles.user_id',
    firstName: 'user_profiles.first_name',
    lastName: 'user_profiles.last_name',
    avatar: 'user_profiles.avatar',
  },
  startLocation: {
    locationId: 'start_locations.location_id',
    locationName: 'start_locations.location_name',
  },
  universities: {
    universityId: 'universities.university_id',
    universityName: 'universities.university_name',
  },
  vehicle: {
    vehicleId: 'vehicles.vehicle_id',
    make: 'vehicles.make',
    model: 'vehicles.model',
    description: 'vehicles.description',
    transmission: 'vehicles.transmission',
    engineCapacity: 'vehicles.engine_capacity',
  },
  cost: {
    costPerPerson: 'commute_costs.cost_per_person|default:0',
  },
};

export const USER_COMMUTES_COMBINED_BY_ID_SCHEMA = {
  commuteId: 'commute_id',
  createdAt: 'created_at',
  transportMode: 'transport_mode',
  availableSeats: 'available_seats',
  maxSeats: 'max_seats',
  departureDateTime: 'departure_date_time',
  commuteStatus: 'commute_status',
  description: 'description',
  recurringDays: 'recurring_days',
  userProfile: {
    userId: 'user_profiles.user_id',
    firstName: 'user_profiles.first_name',
    lastName: 'user_profiles.last_name',
    avatar: 'user_profiles.avatar',
  },
  startLocation: {
    locationId: 'start_locations.location_id',
    locationName: 'start_locations.location_name',
  },
  universities: {
    universityId: 'universities.university_id',
    universityName: 'universities.university_name',
  },
  vehicle: {
    vehicleId: 'vehicles.vehicle_id',
    make: 'vehicles.make',
    model: 'vehicles.model',
    description: 'vehicles.description',
    fuelCostId: 'vehicles.fuel_cost_id',
    transmission: 'vehicles.transmission',
    engineCapacity: 'vehicles.engine_capacity',
  },
  cost: {
    costPerPerson: 'commute_costs.cost_per_person|default:0',
  },
};

export const COMMUTE_HISTORY_SCHEMA = {
  commuteId: 'commute_id',
  createdAt: 'created_at',
  transportMode: 'transport_mode',
  availableSeats: 'available_seats',
  maxSeats: 'max_seats',
  departureDateTime: 'departure_date_time',
  commuteStatus: 'commute_status',
  description: 'description',
  recurringDays: 'recurring_days',
  userProfile: {
    userId: 'user_profiles.user_id',
    firstName: 'user_profiles.first_name',
    lastName: 'user_profiles.last_name',
    avatar: 'user_profiles.avatar',
  },
  startLocation: {
    locationId: 'start_locations.location_id',
    locationName: 'start_locations.location_name',
  },
  universities: {
    universityId: 'universities.university_id',
    universityName: 'universities.university_name',
  },
  vehicle: {
    vehicleId: 'vehicles.vehicle_id',
    make: 'vehicles.make',
    model: 'vehicles.model',
    description: 'vehicles.description',
    fuelCostId: 'vehicles.fuel_cost_id',
    transmission: 'vehicles.transmission',
    engineCapacity: 'vehicles.engine_capacity',
  },
  cost: {
    costPerPerson: 'commute_costs.cost_per_person|default:0',
  },
};
