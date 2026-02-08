<template>
  <div class="todo-app">
    <div class="todo-container">
      <!-- Header с статистикой -->
      <div class="app-header">
        <h1>My Tasks</h1>
        <div v-if="statistics" class="stats">
          <div class="stat-item">
            <span class="stat-value">{{ statistics.total }}</span>
            <span class="stat-label">Total</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ statistics.pending }}</span>
            <span class="stat-label">Pending</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ statistics.completed }}</span>
            <span class="stat-label">Completed</span>
          </div>
        </div>
      </div>

      <!-- Фильтры и поиск -->
      <div class="filters">
        <input
            v-model="filters.search"
            type="text"
            placeholder="🔍 Search todos..."
            class="search-input"
        />

        <select v-model="filters.priority" class="filter-select">
          <option value="">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select v-model="filters.completed" class="filter-select">
          <option value="">All Status</option>
          <option value="false">Pending</option>
          <option value="true">Completed</option>
        </select>

        <button @click="clearFilters" class="btn-clear">Clear</button>
      </div>

      <!-- Форма создания -->
      <TodoForm @submit="handleCreate" :is-loading="createMutation.isPending.value" />

      <!-- Массовые действия -->
      <div v-if="selectedTodos.length > 0" class="bulk-actions">
        <span>{{ selectedTodos.length }} selected</span>
        <button @click="handleBulkDelete" class="btn-danger">
          Delete Selected
        </button>
        <button @click="clearSelection" class="btn-secondary">
          Clear Selection
        </button>
      </div>

      <!-- Список todos -->
      <div v-if="isLoading" class="loading-container">
        <div class="loading"></div>
        <p>Loading todos...</p>
      </div>

      <div v-else-if="error" class="error-container">
        <p>Error loading todos: {{ error.message }}</p>
      </div>

      <div v-else-if="todos?.data?.length === 0" class="empty-state">
        <p>📝 No todos yet. Create your first one!</p>
      </div>

      <div v-else class="todo-list">
        <TodoItem
            v-for="todo in todos?.data"
            :key="todo._id || todo.id"
            :todo="todo"
            :isSelected="selectedTodos.includes(todo._id || todo.id)"
            @toggle="handleToggle"
            @delete="handleDelete"
            @update="handleUpdate"
            @select="handleSelect"
        />
      </div>

      <!-- Пагинация -->
      <div v-if="todos?.pagination" class="pagination">
        <button
            @click="previousPage"
            :disabled="filters.page <= 1"
            class="btn-secondary"
        >
          Previous
        </button>
        <span>Page {{ filters.page }} of {{ todos.pagination.pages }}</span>
        <button
            @click="nextPage"
            :disabled="filters.page >= todos.pagination.pages"
            class="btn-secondary"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import { useTodos, useTodoStatistics, useCreateTodo, useUpdateTodo, useDeleteTodo, useToggleTodo, useBulkDeleteTodos } from '../composables/useApi.js';
import { useTodoStore } from '../store/index.js';
import TodoForm from './TodoForm.vue';
import TodoItem from './TodoItem.vue';

/**
 * TODO APP COMPONENT
 * Использует Pinia store для выбора todos
 */

const todoStore = useTodoStore();

// Вычисляемые свойства из store
const selectedTodos = computed(() => todoStore.selectedTodos);
const clearSelection = () => todoStore.clearSelection();

const filters = ref({
  search: '',
  priority: '',
  completed: '',
  page: 1,
  limit: 10
});

// Queries - передаем просто ref
const { data: todos, isLoading, error, refetch } = useTodos(filters);
const { data: statistics } = useTodoStatistics();

// Mutations
const createMutation = useCreateTodo();
const updateMutation = useUpdateTodo();
const deleteMutation = useDeleteTodo();
const toggleMutation = useToggleTodo();
const bulkDeleteMutation = useBulkDeleteTodos();

// Watch для refetch при изменении фильтров
watch(
    () => [filters.value.search, filters.value.priority, filters.value.completed, filters.value.page],
    () => {
      console.log('Filters changed, refetching...', filters.value);
      refetch();
    }
);

const handleCreate = async (todoData) => {
  try {
    console.log('Creating todo:', todoData);
    await createMutation.mutateAsync(todoData);
    console.log('Todo created successfully');
  } catch (error) {
    console.error('Failed to create todo:', error);
    const errorMessage = error.response?.data?.message || error.message || 'Failed to create todo';
    alert('Error: ' + errorMessage);
  }
};

const handleUpdate = async (id, updates) => {
  try {
    await updateMutation.mutateAsync({ id, data: updates });
  } catch (error) {
    alert('Failed to update todo');
  }
};

const handleDelete = async (id) => {
  if (confirm('Delete this todo?')) {
    try {
      await deleteMutation.mutateAsync(id);
    } catch (error) {
      alert('Failed to delete todo');
    }
  }
};

const handleToggle = async (id) => {
  try {
    await toggleMutation.mutateAsync(id);
  } catch (error) {
    alert('Failed to toggle todo');
  }
};

const handleSelect = (id) => {
  todoStore.toggleSelectTodo(id);
};

const handleBulkDelete = async () => {
  if (confirm(`Delete ${selectedTodos.value.length} todos?`)) {
    try {
      await bulkDeleteMutation.mutateAsync(selectedTodos.value);
      clearSelection();
    } catch (error) {
      alert('Failed to delete todos');
    }
  }
};

const clearFilters = () => {
  filters.value = {
    search: '',
    priority: '',
    completed: '',
    page: 1,
    limit: 10
  };
};

const previousPage = () => {
  if (filters.value.page > 1) {
    filters.value.page--;
  }
};

const nextPage = () => {
  if (filters.value.page < todos.value?.pagination.pages) {
    filters.value.page++;
  }
};
</script>

<style scoped>
.todo-app {
  width: 100%;
  max-width: 900px;
}

.todo-container {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.app-header h1 {
  font-size: 2rem;
  color: #1a202c;
  margin-bottom: 1rem;
}

.stats {
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
}

.stat-label {
  font-size: 0.875rem;
  color: #718096;
}

.filters {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 200px;
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
}

.filter-select {
  padding: 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  cursor: pointer;
}

.btn-clear {
  padding: 0.75rem 1.5rem;
  background: #edf2f7;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.bulk-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #edf2f7;
  border-radius: 8px;
  margin-bottom: 1rem;
}

.btn-danger {
  padding: 0.5rem 1rem;
  background: #fc8181;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.btn-secondary {
  padding: 0.5rem 1rem;
  background: #cbd5e0;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.loading-container,
.error-container,
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #718096;
}

.todo-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 2px solid #e2e8f0;
}
</style>