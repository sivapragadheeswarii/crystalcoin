import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:5001/api', // Use IP to avoid IPv6 issues
    timeout: 15000,
});


// Request interceptor to add the auth token to headers
api.interceptors.request.use((config) => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
        const parsedInfo = JSON.parse(userInfo);
        if (parsedInfo.token) {
            config.headers.Authorization = `Bearer ${parsedInfo.token}`;
        }
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;
