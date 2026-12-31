import api from './api';

export const sessionService = {
  async getSessions(params = {}) {
    const { data } = await api.get('/sessions', { params });
    return data.data;
  },

  async createSession(payload) {
    const { data } = await api.post('/sessions', payload);
    return data.data.session;
  },

  async updateSession(id, payload) {
    const { data } = await api.put(`/sessions/${id}`, payload);
    return data.data.session;
  },

  async toggleSession(id) {
    const { data } = await api.patch(`/sessions/${id}/toggle`);
    return data.data.session;
  },

  async deleteSession(id) {
    const { data } = await api.delete(`/sessions/${id}`);
    return data.data;
  },
};
