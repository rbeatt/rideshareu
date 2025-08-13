export const getAuthStatusResponse = {
  status: 200,
  authStatus: {
    isAuthenticated: true,
    user: {
      id: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
      aud: 'authenticated',
      role: 'authenticated',
      email: 'jross19@qub.ac.uk',
      email_confirmed_at: '2025-02-07T15:20:40.114119Z',
      phone: '',
      confirmed_at: '2025-02-07T15:20:40.114119Z',
      last_sign_in_at: '2025-02-17T20:42:16.87181Z',
      app_metadata: {
        provider: 'email',
        providers: ['email'],
      },
      user_metadata: {
        email: 'jross19@qub.ac.uk',
        email_verified: true,
        phone_verified: false,
        sub: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
      },
      identities: [
        {
          identity_id: 'ee4e4ac1-c8a2-49e8-a0fa-c268f2a6554b',
          id: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
          user_id: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
          identity_data: {
            email: 'jross19@qub.ac.uk',
            email_verified: true,
            phone_verified: false,
            sub: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
          },
          provider: 'email',
          last_sign_in_at: '2025-02-07T15:18:43.693648Z',
          created_at: '2025-02-07T15:18:43.693699Z',
          updated_at: '2025-02-07T15:18:43.693699Z',
          email: 'jross19@qub.ac.uk',
        },
      ],
      created_at: '2025-02-07T15:18:43.685427Z',
      updated_at: '2025-02-17T20:42:30.092127Z',
      is_anonymous: false,
    },
  },
};

export const userResponse = {
  user: {
    id: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'jross19@qub.ac.uk',
    email_confirmed_at: '2025-02-07T15:20:40.114119Z',
    phone: '',
    confirmed_at: '2025-02-07T15:20:40.114119Z',
    last_sign_in_at: '2025-02-17T20:47:25.377537171Z',
    app_metadata: {
      provider: 'email',
      providers: ['email'],
    },
    user_metadata: {
      email: 'jross19@qub.ac.uk',
      email_verified: true,
      phone_verified: false,
      sub: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
    },
    identities: [
      {
        identity_id: 'ee4e4ac1-c8a2-49e8-a0fa-c268f2a6554b',
        id: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
        user_id: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
        identity_data: {
          email: 'jross19@qub.ac.uk',
          email_verified: true,
          phone_verified: false,
          sub: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
        },
        provider: 'email',
        last_sign_in_at: '2025-02-07T15:18:43.693648Z',
        created_at: '2025-02-07T15:18:43.693699Z',
        updated_at: '2025-02-07T15:18:43.693699Z',
        email: 'jross19@qub.ac.uk',
      },
    ],
    created_at: '2025-02-07T15:18:43.685427Z',
    updated_at: '2025-02-17T20:47:25.384847Z',
    is_anonymous: false,
  },
};

export const createJoinRequestResponse = {
  requestId: 212,
  createdAt: '2025-02-17T21:33:49.655696+00:00',
  commuteId: 310,
  userId: 'd24db25a-ba53-441e-b1fc-0149251b70e5',
  requestStatus: 'Pending',
};

export const getJoinRequestsResponse = [
  {
    requestId: 201,
    requestStatus: 'Cancelled',
    commutes: {
      transportMode: 'Car',
      availableSeats: 1,
      departureDateTime: '2025-02-13T13:00:00',
      universities: {
        universityName: "Queen's University Belfast",
      },
      startLocations: {
        locationName: 'BALLYMENA',
      },
    },
    userProfiles: {
      firstName: 'Ryan',
      lastName: 'Beattie',
    },
  },
  {
    requestId: 202,
    requestStatus: 'Expired',
    commutes: {
      transportMode: 'Car',
      availableSeats: 1,
      departureDateTime: '2025-02-13T13:00:00',
      universities: {
        universityName: "Queen's University Belfast",
      },
      startLocations: {
        locationName: 'BALLYMENA',
      },
    },
    userProfiles: {
      firstName: 'Conor',
      lastName: 'Derry',
    },
  },
  {
    requestId: 211,
    requestStatus: 'Approved',
    commutes: {
      transportMode: 'Car',
      availableSeats: 2,
      departureDateTime: '2025-02-20T20:15:00',
      universities: {
        universityName: "Queen's University Belfast",
      },
      startLocations: {
        locationName: 'BALLYMENA',
      },
    },
    userProfiles: {
      firstName: 'Adam',
      lastName: 'Thompson',
    },
  },
];

export const locationsResponse = [
  {
    locationId: 20,
    locationName: 'AUGHNACLOY',
  },
  {
    locationId: 21,
    locationName: 'BAILEYSMILL',
  },
  {
    locationId: 22,
    locationName: 'BALLINAMALLARD',
  },
  {
    locationId: 23,
    locationName: 'BALLINTOY',
  },
  {
    locationId: 24,
    locationName: 'BALLYBOGY',
  },
  {
    locationId: 25,
    locationName: 'BALLYCARRY',
  },
  {
    locationId: 26,
    locationName: 'BALLYCASTLE',
  },
  {
    locationId: 27,
    locationName: 'BALLYCLARE',
  },
  {
    locationId: 28,
    locationName: 'BALLYGALLEY',
  },
  {
    locationId: 29,
    locationName: 'BALLYGAWLEY',
  },
  {
    locationId: 30,
    locationName: 'BALLYGOWAN',
  },
];

export const universityListResponse = [
  {
    university_id: 2,
    university_name: 'The University of Aberdeen',
  },
  {
    university_id: 3,
    university_name: 'University of Abertay Dundee',
  },
  {
    university_id: 4,
    university_name: 'Aberystwyth University',
  },
  {
    university_id: 5,
    university_name: 'Anglia Ruskin University',
  },
  {
    university_id: 6,
    university_name: 'Aston University',
  },
  {
    university_id: 7,
    university_name: 'Bangor University',
  },
  {
    university_id: 8,
    university_name: 'Bath Spa University',
  },
  {
    university_id: 9,
    university_name: 'The University of Bath',
  },
  {
    university_id: 10,
    university_name: 'University of Bedfordshire',
  },
  {
    university_id: 11,
    university_name: 'Birkbeck College',
  },
  {
    university_id: 12,
    university_name: 'Birmingham City University',
  },
];
