// API service for making requests to backend
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

// Helper function to add token to request headers
const getHeaders = (token) => {
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Authentication API
export const authAPI = {
  signup: async (name, email, password, confirmPassword) => {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, email, password, confirmPassword }),
    });
    return response.json();
  },

  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    return response.json();
  },
};

// Documents API
export const documentAPI = {
  upload: async (file, token) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
    return response.json();
  },

  getAll: async (token) => {
    const response = await fetch(`${API_BASE_URL}/documents`, {
      headers: getHeaders(token),
    });
    return response.json();
  },

  getDetails: async (documentId, token) => {
    const response = await fetch(`${API_BASE_URL}/documents/${documentId}`, {
      headers: getHeaders(token),
    });
    return response.json();
  },

  delete: async (documentId, token) => {
    const response = await fetch(`${API_BASE_URL}/documents/${documentId}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    return response.json();
  },
};

// Chat API
export const chatAPI = {
  askQuestion: async (question, token) => {
    const response = await fetch(`${API_BASE_URL}/chat/ask`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify({ question }),
    });
    
    const data = await response.json();
    
    // If response is not ok, throw an error with the message
    if (!response.ok) {
      const errorMessage = data.message || data.error || `Request failed with status ${response.status}`;
      const error = new Error(errorMessage);
      error.status = response.status;
      throw error;
    }
    
    return data;
  },

  getHistory: async (token) => {
    const response = await fetch(`${API_BASE_URL}/chat/history`, {
      headers: getHeaders(token),
    });
    return response.json();
  },

  deleteEntry: async (historyId, token) => {
    const response = await fetch(`${API_BASE_URL}/chat/history/${historyId}`, {
      method: 'DELETE',
      headers: getHeaders(token),
    });
    return response.json();
  },
};
