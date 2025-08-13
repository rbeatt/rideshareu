export interface JoinRequest {
  requestId: number;
  userId?: string;
  commuteId?: number;
  requestStatus?: string;
  commutes?: {
    transportMode?: string;
    availableSeats?: number;
    departureDateTime?: string;
    startLocations?: {
      locationName?: string;
    };
    userProfiles?: {
      firstName?: string;
      lastName?: string;
    };
    universities?: {
      universityName: string;
    };
  };
  userProfiles?: {
    firstName?: string;
    lastName?: string;
  };
}

export enum JoinRequestStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
  CANCELLED = 'Cancelled',
  EXPIRED = 'Expired',
}

export enum JoinRequestType {
  ORGANISER = 'organiser',
  PARTICIPANT = 'participant',
}

interface BaseJoinRequests {
  pending: JoinRequest[];
  approved: JoinRequest[];
  rejected: JoinRequest[];
}

type OrganiserRequests = BaseJoinRequests;

interface ParticipantRequests extends BaseJoinRequests {
  cancelled: JoinRequest[];
  expired: JoinRequest[];
}

export interface Requests {
  organiser: OrganiserRequests;
  participant: ParticipantRequests;
}
