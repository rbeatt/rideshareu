export const CONVERSATION_BY_ID_SCHEMA = {
  id: 'id',
  user1Id: 'user1_id',
  user2Id: 'user2_id',
  createdAt: 'created_at',
  commute: {
    status: 'commutes.commute_status',
    startDateTime: 'commutes.departure_date_time',
    startLocation: 'commutes.start_locations.location_name',
    endLocation: 'commutes.universities.university_name',
  },
  latestMessage: {
    id: 'latest_message[0].id',
    conversationId: 'latest_message[0].conversation_id',
    senderId: 'latest_message[0].sender_id',
    content: 'latest_message[0].content',
    imageUrl: 'latest_message[0].image_url',
    createdAt: 'latest_message[0].created_at',
  },
};

export const CONVERSATION_MESSAGE_SCHEMA = {
  id: 'id',
  conversationId: 'conversation_id',
  senderId: 'sender_id',
  content: 'content',
  imageUrl: 'image_url',
  createdAt: 'created_at',
};
