import API from '../config/api';

export const calendarService = {
  getDateData: (date) =>
    API.get(`/calendar/${date}`).then((r) => r.data),

  saveNote: (date, note) =>
    API.post('/calendar/notes', { date, note }).then((r) => r.data),

  deleteNote: (date) =>
    API.delete(`/calendar/notes/${date}`).then((r) => r.data),

  postDiscussion: (date, message) =>
    API.post('/calendar/discussions', { date, message }).then((r) => r.data),
};
