const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  // Get token from localStorage (in production, consider httpOnly cookies)
  const token = typeof window !== 'undefined' ? localStorage.getItem("accessToken") : null;
  
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  } as Record<string, string>;

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.message || "API request failed") as any;
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authAPI = {
  register: (userData: any) => fetchAPI("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  }),
  login: (credentials: any) => fetchAPI("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  }),
  refreshToken: (refreshToken: string) => fetchAPI("/auth/refresh-token", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  }),
  logout: () => fetchAPI("/auth/logout", { method: "POST" }),
};

export const chatAPI = {
  sendMessage: (message: string, history: any[] = [], chatId: string | null = null) => 
    fetchAPI("/chat", {
      method: "POST",
      body: JSON.stringify({ message, history, chatId }),
    }),
  getChats: (params: Record<string, any> = {}) => 
    fetchAPI(`/chat?${new URLSearchParams(params as any).toString()}`),
  getChat: (id: string) => fetchAPI(`/chat/${id}`),
  deleteChat: (id: string, archive: boolean = true) => 
    fetchAPI(`/chat/${id}?archive=${archive}`, { method: "DELETE" }),
};

export const notesAPI = {
  getNotes: (params: Record<string, any> = {}) => 
    fetchAPI(`/notes?${new URLSearchParams(params as any).toString()}`),
  createNote: (noteData: any) => fetchAPI("/notes", {
    method: "POST",
    body: JSON.stringify(noteData),
  }),
  updateNote: (id: string, noteData: any) => fetchAPI(`/notes/${id}`, {
    method: "PUT",
    body: JSON.stringify(noteData),
  }),
  deleteNote: (id: string, archive: boolean = true) => 
    fetchAPI(`/notes/${id}?archive=${archive}`, { method: "DELETE" }),
  pinNote: (id: string, pinned: boolean) => fetchAPI(`/notes/${id}/pin`, {
    method: "POST",
    body: JSON.stringify({ pinned }),
  }),
};

export const filesAPI = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return fetch(`${API_BASE}/files/upload`, {
      method: "POST",
      body: formData,
      // Token will be added by fetchAPI if we extend it for FormData
    });
  },
  getFiles: (params: Record<string, any> = {}) => 
    fetchAPI(`/files?${new URLSearchParams(params as any).toString()}`),
  getFile: (id: string) => fetchAPI(`/files/${id}`),
  deleteFile: (id: string) => fetchAPI(`/files/${id}`, { method: "DELETE" }),
};

export const usersAPI = {
  getProfile: () => fetchAPI("/users/profile"),
  updateProfile: (profileData: any) => fetchAPI("/users/profile", {
    method: "PUT",
    body: JSON.stringify(profileData),
  }),
  addApiKey: (name: string, key: string) => fetchAPI("/users/api-keys", {
    method: "POST",
    body: JSON.stringify({ name, key }),
  }),
  deleteApiKey: (keyId: string) => fetchAPI(`/users/api-keys/${keyId}`, {
    method: "DELETE",
  }),
  updateSettings: (settings: any) => fetchAPI("/users/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  }),
};
