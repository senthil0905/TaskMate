import API from '../config/api';

export const statsService = {
  getDashboard: (userId) =>
    API.get(`/stats/dashboard/${userId}`).then((r) => r.data),

  getWeekly: (userId) =>
    API.get(`/stats/weekly/${userId}`).then((r) => r.data),

  getMonthly: (userId) =>
    API.get(`/stats/monthly/${userId}`).then((r) => r.data),

  getStreak: (userId) =>
    API.get(`/stats/streak/${userId}`).then((r) => r.data),

  getAdvanced: (userId) =>
    API.get(`/stats/advanced/${userId}`).then((r) => r.data),
};
