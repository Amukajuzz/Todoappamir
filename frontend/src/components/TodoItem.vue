<template>
  <div class="todo-item" :class="{ completed: todo.completed, editing: isEditing }">
    <div class="todo-checkbox">
      <input
          type="checkbox"
          :checked="isSelected"
          @change="$emit('select', todoId)"
      />
    </div>

    <div class="todo-content" @dblclick="startEdit">
      <div class="todo-header">
        <h3 v-if="!isEditing" :class="{ completed: todo.completed }">
          {{ todo.title }}
        </h3>
        <input
            v-else
            v-model="editData.title"
            type="text"
            class="edit-input"
            @blur="saveEdit"
            @keyup.enter="saveEdit"
            @keyup.esc="cancelEdit"
            ref="editInput"
        />

        <div class="todo-badges">
          <span class="badge" :class="`badge-${todo.priority}`">
            {{ priorityIcon }} {{ todo.priority }}
          </span>
          <span v-if="todo.tags?.length" class="badge badge-tags">
            🏷️ {{ todo.tags.join(', ') }}
          </span>
          <span v-if="todo.dueDate" class="badge badge-date">
            📅 {{ formatDate(todo.dueDate) }}
          </span>
        </div>
      </div>

      <p v-if="todo.description && !isEditing" class="todo-description">
        {{ todo.description }}
      </p>
      <textarea
          v-else-if="isEditing"
          v-model="editData.description"
          class="edit-textarea"
          rows="2"
      ></textarea>
    </div>

    <div class="todo-actions">
      <button
          @click="$emit('toggle', todoId)"
          class="btn-action"
          :title="todo.completed ? 'Mark as pending' : 'Mark as completed'"
      >
        {{ todo.completed ? '↩️' : '✓' }}
      </button>
      <button
          v-if="!isEditing"
          @click="startEdit"
          class="btn-action"
          title="Edit"
      >
        ✏️
      </button>
      <button
          @click="$emit('delete', todoId)"
          class="btn-action btn-delete"
          title="Delete"
      >
        🗑️
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue';
import { useTodoStore } from '../store/index.js';

const props = defineProps({
  todo: {
    type: Object,
    required: true
  },
  isSelected: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['toggle', 'delete', 'update', 'select']);

const todoStore = useTodoStore();

// Вычисляемое свойство для получения правильного ID
const todoId = computed(() => props.todo.id || props.todo._id);

const isEditing = ref(false);
const editData = ref({});
const editInput = ref(null);

const priorityIcon = computed(() => {
  switch (props.todo.priority) {
    case 'high': return '🔴';
    case 'medium': return '🟡';
    case 'low': return '🟢';
    default: return '';
  }
});

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

const startEdit = async () => {
  isEditing.value = true;
  editData.value = {
    title: props.todo.title,
    description: props.todo.description
  };

  await nextTick();
  editInput.value?.focus();
};

const saveEdit = () => {
  if (editData.value.title.trim()) {
    emit('update', todoId.value, editData.value);
  }
  isEditing.value = false;
};

const cancelEdit = () => {
  isEditing.value = false;
  editData.value = {};
};
</script>

<style scoped>
.todo-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  transition: all 0.3s;
}

.todo-item:hover {
  border-color: #cbd5e0;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.todo-item.completed {
  opacity: 0.6;
}

.todo-item.editing {
  border-color: #667eea;
  background: #f7fafc;
}

.todo-checkbox input {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.todo-content {
  flex: 1;
  min-width: 0;
}

.todo-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.todo-header h3 {
  font-size: 1.125rem;
  color: #1a202c;
  flex: 1;
}

.todo-header h3.completed {
  text-decoration: line-through;
  color: #a0aec0;
}

.todo-badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.badge-high {
  background: #fed7d7;
  color: #c53030;
}

.badge-medium {
  background: #feebc8;
  color: #c05621;
}

.badge-low {
  background: #c6f6d5;
  color: #22543d;
}

.badge-tags,
.badge-date {
  background: #e6fffa;
  color: #234e52;
}

.todo-description {
  color: #718096;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

.edit-input,
.edit-textarea {
  width: 100%;
  padding: 0.5rem;
  border: 2px solid #667eea;
  border-radius: 4px;
  font-family: inherit;
  font-size: inherit;
}

.edit-textarea {
  resize: vertical;
}

.todo-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  background: #edf2f7;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s;
}

.btn-action:hover {
  background: #e2e8f0;
  transform: translateY(-2px);
}

.btn-delete:hover {
  background: #fed7d7;
}
</style>