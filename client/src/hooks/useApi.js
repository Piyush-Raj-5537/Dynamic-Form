const API_BASE = 'http://localhost:5000/api';

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}

export const api = {
  // Forms
  getForms: () => request('/forms'),
  getForm: (id) => request(`/forms/${id}`),
  createForm: (formData) =>
    request('/forms', {
      method: 'POST',
      body: JSON.stringify(formData),
    }),
  updateForm: (id, formData) =>
    request(`/forms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(formData),
    }),
  deleteForm: (id) =>
    request(`/forms/${id}`, {
      method: 'DELETE',
    }),

  // Submissions
  submitForm: (formId, responses) =>
    request(`/forms/${formId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ responses }),
    }),
  getSubmissions: (formId) => request(`/forms/${formId}/submissions`),
};
