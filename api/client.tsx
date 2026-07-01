import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface RequestMetadata {
  startTime: number;
}

// Extend AxiosRequestConfig to include our custom metadata
declare module 'axios' {
  interface InternalAxiosRequestConfig {
    metadata?: RequestMetadata;
    _retry?: boolean;
  }
  interface AxiosResponse {
    duration?: number;
  }
}

const api: AxiosInstance = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// REQUEST interceptor — attach token to every request
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await AsyncStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    config.metadata = { startTime: Date.now() };
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// RESPONSE interceptor — handle 401 / token refresh globally
api.interceptors.response.use(
  (response: AxiosResponse) => {
    if (response.config.metadata) {
      response.duration = Date.now() - response.config.metadata.startTime;
    }
    return response;
  },
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const newToken = await refreshAuthToken(); // your refresh logic
        await AsyncStorage.setItem('token', newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (e) {
        await AsyncStorage.clear();
        // navigate to login
      }
    }
    return Promise.reject(error);
  }
);

// placeholder — replace with your real refresh logic
async function refreshAuthToken(): Promise<string> {
  const res = await axios.post('/auth/refresh');
  return res.data.token;
}

export default api;