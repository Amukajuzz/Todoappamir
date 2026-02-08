import { z } from 'zod';

/**
 * ZOD - TypeScript-first валидация схем
 *
 * Преимущества:
 * - Типизация из схемы
 * - Валидация на клиенте
 * - Сообщения об ошибках
 * - Трансформация данных
 */

// ====== AUTH SCHEMAS ======

export const registerSchema = z.object({
    username: z
        .string()
        .min(3, 'Username must be at least 3 characters')
        .max(30, 'Username cannot exceed 30 characters')
        .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscore'),

    email: z
        .string()
        .min(1, 'Email is required')
        .email('Invalid email address'),

    password: z
        .string()
        .min(6, 'Password must be at least 6 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain uppercase, lowercase and number')
});

export const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Invalid email address'),

    password: z
        .string()
        .min(1, 'Password is required')
});

export const changePasswordSchema = z.object({
    oldPassword: z
        .string()
        .min(1, 'Current password is required'),

    newPassword: z
        .string()
        .min(6, 'New password must be at least 6 characters')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain uppercase, lowercase and number'),

    confirmPassword: z
        .string()
        .min(1, 'Please confirm your password')
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword']
});

// ====== TODO SCHEMAS ======

export const todoSchema = z.object({
    title: z
        .string()
        .min(3, 'Title must be at least 3 characters')
        .max(100, 'Title cannot exceed 100 characters'),

    description: z
        .string()
        .max(500, 'Description cannot exceed 500 characters')
        .optional()
        .or(z.literal('')),

    completed: z
        .boolean()
        .optional(),

    priority: z
        .enum(['low', 'medium', 'high'])
        .optional(),

    dueDate: z
        .string()
        .optional()
        .or(z.literal('')),

    tags: z
        .array(z.string())
        .optional()
});

export const todoUpdateSchema = todoSchema.partial();

// ====== FILTER SCHEMAS ======

export const filterSchema = z.object({
    completed: z
        .boolean()
        .optional(),

    priority: z
        .enum(['low', 'medium', 'high'])
        .optional(),

    search: z
        .string()
        .optional(),

    sort: z
        .enum(['-createdAt', 'createdAt', '-updatedAt', 'updatedAt', 'title', '-title', 'priority', '-priority'])
        .optional()
        .default('-createdAt'),

    page: z
        .number()
        .int()
        .positive()
        .optional()
        .default(1),

    limit: z
        .number()
        .int()
        .positive()
        .max(100)
        .optional()
        .default(50)
});

// ====== TYPE INFERENCE ======
// Извлекаем TypeScript типы из Zod схем

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type TodoInput = z.infer<typeof todoSchema>;
export type TodoUpdateInput = z.infer<typeof todoUpdateSchema>;
export type FilterInput = z.infer<typeof filterSchema>;

// ====== VALIDATION HELPERS ======

/**
 * Валидация с возвратом ошибок
 */
export const validateForm = (schema, data) => {
    const result = schema.safeParse(data);

    if (result.success) {
        return { success: true, data: result.data };
    }

    // Форматируем ошибки для отображения
    const errors = {};
    result.error.errors.forEach(err => {
        const field = err.path.join('.');
        errors[field] = err.message;
    });

    return { success: false, errors };
};

/**
 * Парсинг с выбросом исключения
 */
export const parseForm = (schema, data) => {
    return schema.parse(data);
};