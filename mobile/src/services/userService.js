import API from '../config/api';

export const userService = {
  getProfile: () =>
    API.get('/user/profile').then((r) => r.data),

  updateProfile: (data) =>
    API.put('/user/profile', data).then((r) => r.data),

  updatePassword: (currentPassword, newPassword) =>
    API.put('/user/password', { currentPassword, newPassword }).then((r) => r.data),

  getSettings: () =>
    API.get('/user/settings').then((r) => r.data),

  updateSettings: (settings) =>
    API.put('/user/settings', settings).then((r) => r.data),

  deleteAccount: () =>
    API.delete('/user/account').then((r) => r.data),
};
