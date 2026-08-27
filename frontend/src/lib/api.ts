import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to every request automatically
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("auth_token");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;

// ==========================================
// API ENDPOINTS MAPPINGS
// ==========================================

export const registerUser = async (data: any) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export const loginUser = async (data: any) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

export const getMe = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

export const uploadMedia = async (mediaType: string, file: File, onProgress?: (progress: number) => void) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post(`/detection/upload/${mediaType}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });
  return response.data;
};

export const getAnalysisDetail = async (id: string) => {
  const response = await api.get(`/detection/analysis/${id}`);
  return response.data;
};

export const getAnalysisHistory = async () => {
  const response = await api.get("/detection/history");
  return response.data;
};

export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");
  return response.data;
};

export const deleteAnalysis = async (id: string) => {
  const response = await api.delete(`/detection/analysis/${id}`);
  return response.data;
};

export const getSystemStatus = async () => {
  const response = await api.get("/status");
  return response.data;
};
