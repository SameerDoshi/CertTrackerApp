const API_BASE = '/api';

export const api = {
  async getDashboard() {
    const response = await fetch(`${API_BASE}/analytics/dashboard`);
    if (!response.ok) throw new Error('Failed to fetch dashboard');
    return response.json();
  },

  async getM2Completion(id) {
    const response = await fetch(`${API_BASE}/analytics/m2/${id}`);
    if (!response.ok) throw new Error('Failed to fetch M2 completion');
    return response.json();
  },

  async getM1Completion(id) {
    const response = await fetch(`${API_BASE}/analytics/m1/${id}`);
    if (!response.ok) throw new Error('Failed to fetch M1 completion');
    return response.json();
  },

  async getCSACompletion(id) {
    const response = await fetch(`${API_BASE}/analytics/csa/${id}`);
    if (!response.ok) throw new Error('Failed to fetch CSA completion');
    return response.json();
  },

  async getCertificationCompletions() {
    const response = await fetch(`${API_BASE}/analytics/certifications`);
    if (!response.ok) throw new Error('Failed to fetch certification completions');
    return response.json();
  },

  async getAllCSAs() {
    const response = await fetch(`${API_BASE}/csas`);
    if (!response.ok) throw new Error('Failed to fetch CSAs');
    return response.json();
  },

  async getAllCertifications() {
    const response = await fetch(`${API_BASE}/certifications`);
    if (!response.ok) throw new Error('Failed to fetch certifications');
    return response.json();
  },

  async addCertificationToCSA(csaId, certId) {
    const response = await fetch(`${API_BASE}/csas/${csaId}/certifications/${certId}`, {
      method: 'POST'
    });
    if (!response.ok) throw new Error('Failed to add certification');
    return response.json();
  },

  async removeCertificationFromCSA(csaId, certId) {
    const response = await fetch(`${API_BASE}/csas/${csaId}/certifications/${certId}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to remove certification');
  }
};
