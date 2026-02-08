import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import { authAPI, todoAPI } from '../api/client.js';
import { useAuthStore } from '../store/index.js';
import { computed } from 'vue';

/**
 * TANSTACK QUERY HOOKS
 * Использует Pinia store для аутентификации
 */

// ====== AUTH QUERIES ======

export function useCurrentUser() {
    const authStore = useAuthStore();

    return useQuery({
        queryKey: ['currentUser'],
        queryFn: async () => {
            const response = await authAPI.getCurrentUser();
            return response.data.user;
        },
        enabled: computed(() => authStore.isAuthenticated),
        staleTime: 5 * 60 * 1000,
        retry: 1
    });
}

export function useRegister() {
    const authStore = useAuthStore();

    return useMutation({
        mutationFn: async (data) => {
            const response = await authAPI.register(data);
            return response.data;
        },
        onSuccess: (data) => {
            authStore.setAuth(data.user, data.tokens);
        }
    });
}

export function useLogin() {
    const authStore = useAuthStore();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await authAPI.login(data);
            return response.data;
        },
        onSuccess: (data) => {
            authStore.setAuth(data.user, data.tokens);
            queryClient.invalidateQueries(['todos']);
        }
    });
}

export function useLogout() {
    const authStore = useAuthStore();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async () => {
            const response = await authAPI.logout();
            return response.data;
        },
        onSuccess: () => {
            authStore.logout();
            queryClient.clear();
        }
    });
}

// ====== TODO QUERIES ======

export function useTodos(filters) {
    return useQuery({
        queryKey: ['todos', filters],
        queryFn: async ({ queryKey }) => {
            // Получаем актуальные значения фильтров из queryKey
            const [, filterValues] = queryKey;
            const params = typeof filterValues.value !== 'undefined' ? filterValues.value : filterValues;

            console.log('Fetching todos with filters:', params);
            const response = await todoAPI.getAll(params);
            return response.data;
        },
        staleTime: 30 * 1000
    });
}

export function useTodo(id) {
    return useQuery({
        queryKey: ['todo', id],
        queryFn: async () => {
            const response = await todoAPI.getById(id);
            return response.data.data;
        },
        enabled: computed(() => !!id)
    });
}

export function useTodoStatistics() {
    return useQuery({
        queryKey: ['todoStatistics'],
        queryFn: async () => {
            const response = await todoAPI.getStatistics();
            return response.data.data;
        },
        staleTime: 60 * 1000
    });
}

export function useCreateTodo() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data) => {
            const response = await todoAPI.create(data);
            return response.data.data;
        },
        onSuccess: (newTodo) => {
            queryClient.setQueryData(['todos'], (old) => {
                if (!old) return old;
                return {
                    ...old,
                    data: [newTodo, ...old.data]
                };
            });

            queryClient.invalidateQueries(['todos']);
            queryClient.invalidateQueries(['todoStatistics']);
        }
    });
}

export function useUpdateTodo() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, data }) => {
            const response = await todoAPI.update(id, data);
            return response.data.data;
        },
        onMutate: async ({ id, data }) => {
            await queryClient.cancelQueries(['todos']);

            const previousTodos = queryClient.getQueryData(['todos']);

            queryClient.setQueryData(['todos'], (old) => {
                if (!old) return old;
                return {
                    ...old,
                    data: old.data.map(todo =>
                        todo.id === id ? { ...todo, ...data } : todo
                    )
                };
            });

            return { previousTodos };
        },
        onError: (err, variables, context) => {
            if (context?.previousTodos) {
                queryClient.setQueryData(['todos'], context.previousTodos);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries(['todos']);
            queryClient.invalidateQueries(['todoStatistics']);
        }
    });
}

export function useDeleteTodo() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const response = await todoAPI.delete(id);
            return response.data;
        },
        onMutate: async (id) => {
            await queryClient.cancelQueries(['todos']);

            const previousTodos = queryClient.getQueryData(['todos']);

            queryClient.setQueryData(['todos'], (old) => {
                if (!old) return old;
                return {
                    ...old,
                    data: old.data.filter(todo => todo.id !== id)
                };
            });

            return { previousTodos };
        },
        onError: (err, variables, context) => {
            if (context?.previousTodos) {
                queryClient.setQueryData(['todos'], context.previousTodos);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries(['todos']);
            queryClient.invalidateQueries(['todoStatistics']);
        }
    });
}

export function useToggleTodo() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id) => {
            const response = await todoAPI.toggleComplete(id);
            return response.data.data;
        },
        onMutate: async (id) => {
            await queryClient.cancelQueries(['todos']);

            const previousTodos = queryClient.getQueryData(['todos']);

            queryClient.setQueryData(['todos'], (old) => {
                if (!old) return old;
                return {
                    ...old,
                    data: old.data.map(todo =>
                        todo.id === id ? { ...todo, completed: !todo.completed } : todo
                    )
                };
            });

            return { previousTodos };
        },
        onError: (err, variables, context) => {
            if (context?.previousTodos) {
                queryClient.setQueryData(['todos'], context.previousTodos);
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries(['todos']);
            queryClient.invalidateQueries(['todoStatistics']);
        }
    });
}

export function useBulkDeleteTodos() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (ids) => {
            const response = await todoAPI.bulkDelete(ids);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['todos']);
            queryClient.invalidateQueries(['todoStatistics']);
        }
    });
}