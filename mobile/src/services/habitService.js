import API from '../config/api';

export const habitService = {
  // GET /api/habits/:userId
  getHabits: (userId) =>
    API.get(`/habits/${userId}`).then((r) => r.data),

  // GET /api/habits/history/:userId
  getHistory: (userId) =>
    API.get(`/habits/history/${userId}`).then((r) => r.data),

  // POST /api/habits
  createHabit: (data) =>
    API.post('/habits', data).then((r) => r.data),

  // PUT /api/habits/:id
  updateHabit: (id, data) =>
    API.put(`/habits/${id}`, data).then((r) => r.data),

  // DELETE /api/habits/:id  (soft delete)
  deleteHabit: (id) =>
    API.delete(`/habits/${id}`).then((r) => r.data),

  // POST /api/habits/:id/check  — mark habit done today
  checkHabit: (id, userId, notes = '') =>
    API.post(`/habits/${id}/check`, { user_id: userId, notes }).then((r) => r.data),
};
