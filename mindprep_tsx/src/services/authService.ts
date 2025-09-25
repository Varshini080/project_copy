// authService.ts
import axios from 'axios';

// Define the base URL for API requests
const API_BASE_URL = 'http://localhost:3000';

// Configure axios with the base URL
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the auth token in requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interface for user data
export interface User {
  _id: string;
  username: string;
  email: string;
}

// Interface for signin data
export interface SigninData {
  email: string;
  password: string;
}

// Interface for signup data
export interface SignupData {
  username: string;
  email: string;
  password: string;
}

// Interface for auth response
export interface AuthResponse {
  token: string;
  message?: string;
}

/**
 * Sign in a user
 * @param data User credentials
 * @returns Promise with auth response
 */
export const signin = async (data: SigninData): Promise<AuthResponse> => {
  try {
    const response = await api.post('/signin', data);
    return response.data;
  } catch (error) {
    console.error('Signin error:', error);
    throw error;
  }
};

/**
 * Sign up a new user
 * @param data User registration data
 * @returns Promise with auth response
 */
export const signup = async (data: SignupData): Promise<AuthResponse> => {
  try {
    const response = await api.post('/signup', data);
    return response.data;
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
};

/**
 * Get the current user's profile
 * @returns Promise with user data
 */
export const getCurrentUser = async (): Promise<User> => {
  try {
    const response = await api.get('/user/profile');
    return response.data;
  } catch (error) {
    console.error('Get user error:', error);
    throw error;
  }
};

/**
 * Check if the user is authenticated
 * @returns Boolean indicating if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return localStorage.getItem('token') !== null;
};

/**
 * Log out the current user
 */
export const logout = (): void => {
  localStorage.removeItem('token');
};