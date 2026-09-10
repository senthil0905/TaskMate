import API from '../config/api';

export const notificationService = {
  getAll: () =>
    API.get('/notifications').then((r) => r.data),

  getUnreadCount: () =>
    API.get('/notifications/unread-count').then((r) => r.data),

  markAsRead: (id) =>
    API.patch(`/notifications/${id}/read`).then((r) => r.data),

  markAllAsRead: () =>
    API.patch('/notifications/read-all').then((r) => r.data),

  delete: (id) =>
    API.delete(`/notifications/${id}`).then((r) => r.data),
};
