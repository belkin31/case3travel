import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { api } from '@/api/client';
import type { UserPublic, LoginRequest, RegisterRequest } from '@/contracts';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserPublic | null>(null);
  const token = ref<string | null>(localStorage.getItem('token'));
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value && !!user.value);

  async function init() {
    if (!token.value) return;
    try {
      user.value = await api.me();
    } catch {
      logout();
    }
  }

  async function login(body: LoginRequest) {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.login(body);
      token.value = response.token;
      user.value = response.user;
      localStorage.setItem('token', response.token);
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Ошибка входа';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  async function register(body: RegisterRequest) {
    loading.value = true;
    error.value = null;
    try {
      const response = await api.register(body);
      token.value = response.token;
      user.value = response.user;
      localStorage.setItem('token', response.token);
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Ошибка регистрации';
      throw e;
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('token');
  }

  return { user, token, loading, error, isAuthenticated, init, login, register, logout };
});
