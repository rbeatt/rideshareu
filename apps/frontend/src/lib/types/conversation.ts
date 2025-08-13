import { CommuteStatus } from './commute-status';
import { Message } from './message';

export interface Conversation {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: string;
  commute: Commute;
  latestMessage?: Message;
}

export interface Commute {
  status: CommuteStatus;
  startLocation: string;
  endLocation: string;
}
