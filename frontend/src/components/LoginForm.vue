<template>
  <div class="auth-container">
    <div class="auth-card">
      <h2>{{ isRegisterMode ? 'Create Account' : 'Welcome Back' }}</h2>
      <p class="subtitle">{{ isRegisterMode ? 'Sign up to get started' : 'Sign in to your account' }}</p>

      <form @submit.prevent="handleSubmit">
        <!-- Username (только для регистрации) -->
        <div v-if="isRegisterMode" class="form-group">
          <label>Username</label>
          <input
              v-model="formData.username"
              type="text"
              placeholder="johndoe"
              :class="{ error: errors.username }"
          />
          <span v-if="errors.username" class="error-message">{{ errors.username }}</span>
        </div>

        <!-- Email -->
        <div class="form-group">
          <label>Email</label>
          <input
              v-model="formData.email"
              type="email"
              placeholder="john@example.com"
              :class="{ error: errors.email }"
          />
          <span v-if="errors.email" class="error-message">{{ errors.email }}</span>
        </div>

        <!-- Password -->
        <div class="form-group">
          <label>Password</label>
          <input
              v-model="formData.password"
              type="password"
              placeholder="••••••••"
              :class="{ error: errors.password }"
          />
          <span v-if="errors.password" class="error-message">{{ errors.password }}</span>
        </div>

        <!-- Error Message -->
        <div v-if="errorMessage" class="alert-error">
          {{ errorMessage }}
        </div>

        <!-- Submit Button -->
        <button
            type="submit"
            class="btn btn-primary btn-full"
            :disabled="isLoading"
        >
          <span v-if="isLoading" class="loading"></span>
          <span v-else>{{ isRegisterMode ? 'Sign Up' : 'Sign In' }}</span>
        </button>
      </form>

      <!-- Toggle Mode -->
      <p class="toggle-mode">
        {{ isRegisterMode ? 'Already have an account?' : "Don't have an account?" }}
        <a href="#" @click.prevent="toggleMode">
          {{ isRegisterMode ? 'Sign In' : 'Sign Up' }}
        </a>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useLogin, useRegister } from '../composables/useApi.js';
import { loginSchema, registerSchema, validateForm } from '../schemas/index.ts';

/**
 * LOGIN/REGISTER COMPONENT
 *
 * Демонстрирует:
 * - Reactive refs
 * - Computed properties
 * - Form validation с Zod
 * - composables mutations
 * - Обработку ошибок
 */

const isRegisterMode = ref(false);
const formData = ref({
  username: '',
  email: '',
  password: ''
});
const errors = ref({});
const errorMessage = ref('');

const loginMutation = useLogin();
const registerMutation = useRegister();

const isLoading = computed(() => {
  return loginMutation.isPending.value || registerMutation.isPending.value;
});

const toggleMode = () => {
  isRegisterMode.value = !isRegisterMode.value;
  errors.value = {};
  errorMessage.value = '';
  formData.value = {
    username: '',
    email: '',
    password: ''
  };
};

const handleSubmit = async () => {
  errors.value = {};
  errorMessage.value = '';

  // Валидация с Zod
  const schema = isRegisterMode.value ? registerSchema : loginSchema;
  const validation = validateForm(schema, formData.value);

  if (!validation.success) {
    errors.value = validation.errors;
    return;
  }

  try {
    if (isRegisterMode.value) {
      await registerMutation.mutateAsync(formData.value);
    } else {
      await loginMutation.mutateAsync(formData.value);
    }
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'An error occurred';
  }
};
</script>

<style scoped>
.auth-container {
  width: 100%;
  max-width: 450px;
}

.auth-card {
  background: white;
  border-radius: 16px;
  padding: 2.5rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.auth-card h2 {
  font-size: 2rem;
  color: #1a202c;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #718096;
  margin-bottom: 2rem;
}

.btn-full {
  width: 100%;
}

.alert-error {
  background: #fed7d7;
  color: #c53030;
  padding: 0.75rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.toggle-mode {
  text-align: center;
  margin-top: 1.5rem;
  color: #718096;
}

.toggle-mode a {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.toggle-mode a:hover {
  text-decoration: underline;
}

input.error {
  border-color: #e53e3e;
}
</style>