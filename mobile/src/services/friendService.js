import API from '../config/api';

export const friendService = {
  // GET /api/friends  — friends + incoming/outgoing requests
  getFriends: () =>
    API.get('/friends').then((r) => r.data),

  // GET /api/friends/search?q=...
  searchUsers: (query) =>
    API.get('/friends/search', { params: { q: query } }).then((r) => r.data),

  // GET /api/friends/progress/:userId
  getFriendProgress: (userId) =>
    API.get(`/friends/progress/${userId}`).then((r) => r.data),

  // POST /api/friends/request  — send friend request
  sendRequest: (receiverId) =>
    API.post('/friends/request', { receiver_id: receiverId }).then((r) => r.data),

  // PATCH /api/friends/request/:id  — accept or reject
  updateRequest: (id, status) =>
    API.patch(`/friends/request/${id}`, { status }).then((r) => r.data),

  // DELETE /api/friends/request/:id  — cancel outgoing request
  cancelRequest: (id) =>
    API.delete(`/friends/request/${id}`).then((r) => r.data),

  // DELETE /api/friends/:id  — remove friend
  removeFriend: (friendUserId) =>
    API.delete(`/friends/${friendUserId}`).then((r) => r.data),
};
