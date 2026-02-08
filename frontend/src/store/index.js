import { defineStore } from 'pinia';

/**
 * PINIA - Официальный стейт-менеджмент для Vue 3
 *
 * Преимущества:
 * ✅ Официальная поддержка Vue
 * ✅ TypeScript из коробки
 * ✅ DevTools
 * ✅ Простой синтаксис
 * ✅ Composition API стиль
 */

// ====== AUTH STORE ======

export const useAuthStore = defineStore('auth', {
    // STATE
    state: () => ({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false
    }),

    // GETTERS (вычисляемые свойства)
    getters: {
        currentUser: (state) => state.user,
        isLoggedIn: (state) => state.isAuthenticated
    },

    // ACTIONS (методы)
    actions: {
        // Установить пользователя и токены
        setAuth(user, tokens) {
            this.user = user;
            this.accessToken = tokens.accessToken;
            this.refreshToken = tokens.refreshToken;
            this.isAuthenticated = true;

            // Сохраняем в localStorage
            localStorage.setItem('accessToken', tokens.accessToken);
            localStorage.setItem('refreshToken', tokens.refreshToken);
            localStorage.setItem('user', JSON.stringify(user));
        },

        // Обновить данные пользователя
        setUser(user) {
            this.user = user;
            localStorage.setItem('user', JSON.stringify(user));
        },

        // Обновить токены
        setTokens(tokens) {
            this.accessToken = tokens.accessToken;
            this.refreshToken = tokens.refreshToken;
            localStorage.setItem('accessToken', tokens.accessToken);
            localStorage.setItem('refreshToken', tokens.refreshToken);
        },

        // Выйти из системы
        logout() {
            this.user = null;
            this.accessToken = null;
            this.refreshToken = null;
            this.isAuthenticated = false;

            // Очистка localStorage
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
        },

        // Загрузка состояния из localStorage
        hydrate() {
            const token = localStorage.getItem('accessToken');
            const user = localStorage.getItem('user');

            if (token && user) {
                this.accessToken = token;
                this.refreshToken = localStorage.getItem('refreshToken');
                this.user = JSON.parse(user);
                this.isAuthenticated = true;
            }
        }
    }
});

// ====== TODO STORE ======

export const useTodoStore = defineStore('todo', {
    state: () => ({
        selectedTodos: []
    }),

    getters: {
        selectedCount: (state) => state.selectedTodos.length,
        hasSelection: (state) => state.selectedTodos.length > 0
    },

    actions: {
        toggleSelectTodo(id) {
            const index = this.selectedTodos.indexOf(id);
            if (index > -1) {
                this.selectedTodos.splice(index, 1);
            } else {
                this.selectedTodos.push(id);
            }
        },

        selectAll(todoIds) {
            this.selectedTodos = [...todoIds];
        },

        clearSelection() {
            this.selectedTodos = [];
        },

        isSelected(id) {
            return this.selectedTodos.includes(id);
        }
    }
});