export const PARTICIPANT_JOIN_REQUEST_SCHEMA = {
  requestId: 'request_id',
  requestStatus: 'request_status',
  commuteId: 'commute_id',
  commutes: {
    transportMode: 'commutes.transport_mode',
    availableSeats: 'commutes.available_seats',
    departureDateTime: 'commutes.departure_date_time',
    universities: {
      universityName: 'commutes.universities.university_name',
    },
    startLocations: {
      locationName: 'commutes.start_locations.location_name',
    },
    userProfiles: {
      firstName: 'commutes.user_profiles.first_name',
      lastName: 'commutes.user_profiles.last_name',
    },
  },
};

export const ORGANISER_JOIN_REQUEST_SCHEMA = {
  requestId: 'request_id',
  requestStatus: 'request_status',
  commutes: {
    transportMode: 'commutes.transport_mode',
    availableSeats: 'commutes.available_seats',
    departureDateTime: 'commutes.departure_date_time',
    universities: {
      universityName: 'commutes.universities.university_name',
    },
    startLocations: {
      locationName: 'commutes.start_locations.location_name',
    },
  },
  userProfiles: {
    firstName: 'user_profiles.first_name',
    lastName: 'user_profiles.last_name',
  },
};

export const CREATE_JOIN_REQUEST_SCHEMA = {
  requestId: 'request_id',
  createdAt: 'created_at',
  commuteId: 'commute_id',
  userId: 'user_id',
  requestStatus: 'request_status',
};
