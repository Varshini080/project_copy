// authService.js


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

/**
 * Sign in a user
 * @param {Object} data - User credentials
 * @param {string} data.email - User email
 * @param {string} data.password - User password
 * @returns {Promise} - Promise with user data and token
 */
export const signin = async (data) => {
  try {
    // The backend API endpoint is /signin, not /auth/signin
    const response = await api.post('/signin', data);
    // Store the token in localStorage for authentication
    localStorage.setItem('token', response.data.token);
    return response.data;
  } catch (error) {
    console.error('Signin error:', error);
    throw error;
  }
};

/**
 * Sign up a new user
 * @param {Object} data - User registration data
 * @param {string} data.username - Username
 * @param {string} data.email - User email
 * @param {string} data.password - User password
 * @returns {Promise} - Promise with user data and token
 */
export const signup = async (data) => {
  try {
    // The backend API endpoint is /signup, not /auth/signup
    const response = await api.post('/signup', data);
    // Store the token in localStorage for authentication
    localStorage.setItem('token', response.data.token);
    return response.data;
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
};

/**
 * Sign out the current user
 */
export const signout = () => {
  localStorage.removeItem('token');
};

/**
 * Get the current user's profile
 * @returns {Promise} - Promise with user data
 */
export const getCurrentUser = async () => {
  try {
    // The backend API endpoint for getting user profile might be different
    // Based on the backend structure, adjust this endpoint
    const response = await api.get('/me');
    return response.data;
  } catch (error) {
    console.error('Get current user error:', error);
    throw error;
  }
};

/**
 * Check if the user is authenticated
 * @returns {boolean} - True if authenticated, false otherwise
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

// Export types for TypeScript
export const SigninData = {};
export const SignupData = {};
export const User = {};
export const AuthResponse = {};