import axios from 'axios';

const API_URL = 'http://localhost:8000/api/';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const requestOTP = async (phone_number) => {
    return await api.post('users/auth/otp/request/', { phone_number });
};

export const verifyOTP = async (phone_number, otp) => {
    return await api.post('users/auth/otp/verify/', { phone_number, otp });
};

export const loginUser = async (credentials) => {
    return await api.post('users/auth/login/', credentials);
};

export const registerUser = async (userData) => {
    return await api.post('users/auth/register/', userData);
};

export default api;
