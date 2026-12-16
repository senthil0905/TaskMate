import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// ─────────────────────────────────────────────────────────────────────────────
// API Base URL
// • DEV : use your PC's LAN IP so physical devices on the same Wi-Fi can reach it
// • PROD: replace with your Render.com URL after deploying the API
// ─────────────────────────────────────────────────────────────────────────────
const DEV_IP = '172.16.60.207';   // ← your PC's IPv4 on local network
const DEV_PORT = '5000';

// ⚠️ REPLACE THIS AFTER DEPLOYING TO RENDER:
// Get your URL from Render Dashboard → Your Web Service → URL
const PROD_API_URL = 'https://taskmate-api-x0lr.onrender.com/api';

export const API_BASE_URL = __DEV__
  ? `http://${DEV_IP}:${DEV_PORT}/api`
  : PROD_API_URL;

// ─────────────────────────────────────────────────────────────────────────────
// Axios Instance
// ─────────────────────────────────────────────────────────────────────────────
const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // Increased for Render cold starts (free tier spins down)
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Request interceptor — attach JWT token automatically
// ─────────────────────────────────────────────────────────────────────────────
API.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('taskmate_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // SecureStore unavailable — continue without token
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─────────────────────────────────────────────────────────────────────────────
// Response interceptor — normalise errors
// ─────────────────────────────────────────────────────────────────────────────
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export default API;