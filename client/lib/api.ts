const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export async function fetchAPI(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  // Get token from localStorage (in production, consider httpOnly cookies)
  const token = typeof window !== 'undefined' ? localStorage.getItem("accessToken") : null;
  
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || "API request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authAPI = {
  register: (userData) => fetchAPI("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  }),
  login: (credentials) => fetchAPI("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  }),
  refreshToken: (refreshToken) => fetchAPI("/auth/refresh-token", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  }),
  logout: () => fetchAPI("/auth/logout", { method: "POST" }),
};

export const chatAPI = {
  sendMessage: (message, history = [], chatId = null) => 
    fetchAPI("/chat", {
      method: "POST",
      body: JSON.stringify({ message, history, chatId }),
    }),
  getChats: (params = {}) => 
    fetchAPI(`/chat?${new URLSearchParams(params).toString()}`),
  getChat: (id) => fetchAPI(`/chat/${id}`),
  deleteChat: (id, archive = true) => 
    fetchAPI(`/chat/${id}?archive=${archive}`, { method: "DELETE" }),
};

export const notesAPI = {
  getNotes: (params = {}) => 
    fetchAPI(`/notes?${new URLSearchParams(params).toString()}`),
  createNote: (noteData) => fetchAPI("/notes", {
    method: "POST",
    body: JSON.stringify(noteData),
  }),
  updateNote: (id, noteData) => fetchAPI(`/notes/${id}`, {
    method: "PUT",
    body: JSON.stringify(noteData),
  }),
  deleteNote: (id, archive = true) => 
    fetchAPI(`/notes/${id}?archive=${archive}`, { method: "DELETE" }),
  pinNote: (id, pinned) => fetchAPI(`/notes/${id}/pin`, {
    method: "POST",
    body: JSON.stringify({ pinned }),
  }),
};

export const filesAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return fetch(`${API_BASE}/files/upload`, {
      method: "POST",
      body: formData,
      // Token will be added by fetchAPI if we extend it for FormData
    });
  },
  getFiles: (params = {}) => 
    fetchAPI(`/files?${new URLSearchParams(params).toString()}`),
  getFile: (id) => fetchAPI(`/files/${id}`),
  deleteFile: (id) => fetchAPI(`/files/${id}`, { method: "DELETE" }),
};

export const usersAPI = {
  getProfile: () => fetchAPI("/users/profile"),
  updateProfile: (profileData) => fetchAPI("/users/profile", {
    method: "PUT",
    body: JSON.stringify(profileData),
  }),
  addApiKey: (name, key) => fetchAPI("/users/api-keys", {
    method: "POST",
    body: JSON.stringify({ name, key }),
  }),
  deleteApiKey: (keyId) => fetchAPI(`/users/api-keys/${keyId}`, {
    method: "DELETE",
  }),
  updateSettings: (settings) => fetchAPI("/users/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  }),
};
