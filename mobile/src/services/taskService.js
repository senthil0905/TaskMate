import API from '../config/api';

export const taskService = {
  // GET /api/tasks/dashboard  — recent tasks for dashboard
  getDashboardTasks: () =>
    API.get('/tasks/dashboard').then((r) => r.data),

  // GET /api/tasks/:user_id  — all tasks (own + friends')
  getTasks: (userId) =>
    API.get(`/tasks/${userId}`).then((r) => r.data),

  // POST /api/tasks
  createTask: (data) =>
    API.post('/tasks', data).then((r) => r.data),

  // PUT /api/tasks/:id
  updateTask: (id, data) =>
    API.put(`/tasks/${id}`, data).then((r) => r.data),

  // DELETE /api/tasks/:id
  deleteTask: (id) =>
    API.delete(`/tasks/${id}`).then((r) => r.data),

  // PATCH /api/tasks/:id/status  — toggle complete/incomplete
  toggleStatus: (id) =>
    API.patch(`/tasks/${id}/status`).then((r) => r.data),
};
