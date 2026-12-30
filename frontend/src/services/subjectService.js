import api from './api';

export const subjectService = {
  async getSubjects() {
    const { data } = await api.get('/subjects');
    return data.data.subjects;
  },

  async createSubject(payload) {
    const { data } = await api.post('/subjects', payload);
    return data.data.subject;
  },

  async updateSubject(id, payload) {
    const { data } = await api.put(`/subjects/${id}`, payload);
    return data.data.subject;
  },

  async deleteSubject(id) {
    const { data } = await api.delete(`/subjects/${id}`);
    return data.data;
  },
};
