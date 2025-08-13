export interface UserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  universityId: number;
  vehicleId: number;
  vehicles: {
    make: string;
  };
  universities: {
    universityName: string;
  };
  emergencyFirstName: string;
  emergencyLastName: string;
  emergencyEmail: string;
  avatar: string;
}

export interface CreateUserProfile {
  userId: string;
  firstName: string;
  lastName: string;
  universityId: number;
  vehicleId: number;
  emergencyFirstName: string;
  emergencyLastName: string;
  emergencyEmail: string;
}

export interface User {
  userId: string;
  email: string;
}
