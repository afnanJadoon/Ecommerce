import axios from 'axios';

const configuredUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const API_URL = configuredUrl.replace(/\/$/, '').replace(/\/api$/, '');

// One axios instance: every request goes to <API_URL>/api
const client = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { Authorization: 'Bearer demo-token' },
});

export async function apiRequest(path, { method = 'GET', body, role = 'customer' } = {}) {
  try {
    const response = await client.request({
      url: path.startsWith('/') ? path : `/${path}`,
      method,
      data: body,
      headers: { 'x-user-role': role },
    });
    return response.data;
  } catch (error) {
    // axios puts the server's JSON error in error.response.data
    const data = error.response ? error.response.data : null;
    const message = !data
      ? error.message
      : typeof data === 'string'
        ? data
        : Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
    throw new Error(message || `Request failed (${error.response ? error.response.status : 'no response'})`);
  }
}
