<template>
  <form @submit.prevent="handleSubmit" class="todo-form">
    <div class="form-row">
      <div class="form-group flex-1">
        <input
            v-model="formData.title"
            type="text"
            placeholder="What needs to be done?"
            :class="{ error: errors.title }"
        />
        <span v-if="errors.title" class="error-message">{{ errors.title }}</span>
      </div>

      <div class="form-group">
        <select v-model="formData.priority">
          <option value="low">🟢 Low</option>
          <option value="medium">🟡 Medium</option>
          <option value="high">🔴 High</option>
        </select>
      </div>

      <button type="submit" class="btn btn-primary" :disabled="isLoading">
        <span v-if="isLoading" class="loading"></span>
        <span v-else>Add Task</span>
      </button>
    </div>

    <!-- Дополнительные поля (опционально) -->
    <div v-if="showDetails" class="form-details">
      <div class="form-group">
        <textarea
            v-model="formData.description"
            placeholder="Description (optional)"
            rows="3"
        ></textarea>
      </div>

      <div class="form-row">
        <div class="form-group flex-1">
          <input
              v-model="formData.dueDate"
              type="datetime-local"
              placeholder="Due date"
          />
        </div>

        <div class="form-group flex-1">
          <input
              v-model="tagInput"
              type="text"
              placeholder="Tags (comma separated)"
          />
        </div>
      </div>
    </div>

    <button
        type="button"
        @click="showDetails = !showDetails"
        class="btn-toggle-details"
    >
      {{ showDetails ? '▲ Hide Details' : '▼ Show Details' }}
    </button>
  </form>
</template>

<script setup>
import { ref } from 'vue';

/**
 * TODO FORM COMPONENT (SIMPLIFIED)
 * Без Zod валидации для надежности
 */

defineProps({
  isLoading: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['submit']);

const showDetails = ref(false);
const formData = ref({
  title: '',
  description: '',
  priority: 'medium',
  dueDate: '',
  tags: []
});
const tagInput = ref('');
const errors = ref({});

const handleSubmit = () => {
  errors.value = {};

  // Простая валидация
  if (!formData.value.title || formData.value.title.trim().length < 3) {
    errors.value.title = 'Title must be at least 3 characters';
    return;
  }

  // Подготавливаем данные
  const submitData = {
    title: formData.value.title.trim(),
    priority: formData.value.priority || 'medium'
  };

  // Добавляем опциональные поля
  if (formData.value.description && formData.value.description.trim()) {
    submitData.description = formData.value.description.trim();
  }

  if (formData.value.dueDate) {
    submitData.dueDate = new Date(formData.value.dueDate).toISOString();
  }

  if (tagInput.value && tagInput.value.trim()) {
    submitData.tags = tagInput.value.split(',').map(tag => tag.trim()).filter(Boolean);
  }

  console.log('Submitting todo:', submitData);

  // Отправляем данные
  emit('submit', submitData);

  // Очищаем форму
  formData.value = {
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    tags: []
  };
  tagInput.value = '';
  showDetails.value = false;
};
</script>

<style scoped>
.todo-form {
  background: #f7fafc;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
}

.form-row {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.flex-1 {
  flex: 1;
}

.form-group input,
.form-group select,
.form-group textarea {
  margin-bottom: 0;
}

.form-details {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 2px solid #e2e8f0;
}

.btn-toggle-details {
  background: none;
  border: none;
  color: #667eea;
  cursor: pointer;
  font-size: 0.875rem;
  margin-top: 0.5rem;
  padding: 0.5rem 0;
  width: 100%;
  text-align: left;
}

.btn-toggle-details:hover {
  text-decoration: underline;
}
</style>