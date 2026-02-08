import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { VueQueryPlugin } from '@tanstack/vue-query';
import App from './App.vue';

/**
 * MAIN ENTRY POINT
 *
 * Инициализация Vue 3 приложения с плагинами
 */

const app = createApp(App);

// Pinia - State Management
const pinia = createPinia();
app.use(pinia);

// TanStack Query - Server State Management
app.use(VueQueryPlugin, {
    queryClientConfig: {
        defaultOptions: {
            queries: {
                refetchOnWindowFocus: false,
                retry: 1,
                staleTime: 60 * 1000
            }
        }
    }
});

app.mount('#app');