import axios from 'axios';

/*
  AXIOS API CLIENT

  Axios vs Fetch:
  Автоматическое преобразование JSON
  Перехватчики (interceptors)
  Отмена запросов
  Защита от CSRF
  Прогресс загрузки
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Создаем экземпляр axios
const api = axios.create({
    baseURL: API_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

/*
  INTERCEPTOR
 Автоматически добавляет JWT токен к каждому запросу
 */
api.interceptors.request.use(
    (config) => {
        // Получаем токен из localStorage
        const token = localStorage.getItem('accessToken');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        console.log(`${config.method.toUpperCase()} ${config.url}`);

        return config;
    },
    (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
    }
);

/*
 RESPONSE INTERCEPTOR
 Обрабатывает ответы и автоматически обновляет токены
 */
api.interceptors.response.use(
    (response) => {
        console.log(`${response.status} ${response.config.url}`);
        return response;
    },
    async (error) => {
        const originalRequest = error.config;

        // Если получили 401 (Unauthorized) и это не запрос на refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                // Пытаемся обновить токен
                const refreshToken = localStorage.getItem('refreshToken');

                if (refreshToken) {
                    const response = await axios.post(`${API_URL}/auth/refresh`, {
                        refreshToken
                    });

                    const { accessToken, refreshToken: newRefreshToken } = response.data.tokens;

                    // Сохраняем новые токены
                    localStorage.setItem('accessToken', accessToken);
                    localStorage.setItem('refreshToken', newRefreshToken);

                    // Повторяем оригинальный запрос с новым токеном
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    return api(originalRequest);
                }
            } catch (refreshError) {
                // Если обновление токена не удалось - выходим
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                localStorage.removeItem('user');

                // Редирект на логин (будет обработано в компоненте)
                window.location.href = '/login';

                return Promise.reject(refreshError);
            }
        }

        console.error(`${error.response?.status} ${error.config?.url}`, error.response?.data);
        return Promise.reject(error);
    }
);

/*
 API МЕТОДЫ
 */


export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    logout: () => api.post('/auth/logout'),
    getCurrentUser: () => api.get('/auth/me'),
    updateProfile: (data) => api.put('/auth/profile', data),
    changePassword: (data) => api.put('/auth/password', data),
    refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken })
};


export const todoAPI = {
    // Получить все todos с фильтрами
    getAll: (params) => {
        // Очищаем пустые параметры
        const cleanParams = {};
        if (params.search && params.search.trim()) cleanParams.search = params.search.trim();
        if (params.priority) cleanParams.priority = params.priority;
        if (params.completed !== '' && params.completed !== undefined) cleanParams.completed = params.completed;
        if (params.sort) cleanParams.sort = params.sort;
        if (params.page) cleanParams.page = params.page;
        if (params.limit) cleanParams.limit = params.limit;

        console.log('API call params:', cleanParams);
        return api.get('/todos', { params: cleanParams });
    },

    getById: (id) => api.get(`/todos/${id}`),

    create: (data) => api.post('/todos', data),

    update: (id, data) => api.put(`/todos/${id}`, data),

    delete: (id) => api.delete(`/todos/${id}`),

    toggleComplete: (id) => api.patch(`/todos/${id}/toggle`),

    bulkUpdate: (ids, updateData) => api.put('/todos/bulk', { ids, updateData }),

    bulkDelete: (ids) => api.delete('/todos/bulk', { data: { ids } }),

    getStatistics: () => api.get('/todos/statistics'),

    getByPriority: (priority) => api.get(`/todos/priority/${priority}`)
};

export default api;