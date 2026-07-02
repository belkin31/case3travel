<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();

const username = ref('');
const email = ref('');
const password = ref('');
const error = ref<string | null>(null);

async function submit() {
  error.value = null;
  try {
    await auth.register({
      username: username.value,
      email: email.value,
      password: password.value,
    });
    router.push('/');
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Ошибка регистрации';
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card card">
      <h1>Регистрация</h1>
      <p class="hint">Создайте аккаунт, чтобы записывать свои путешествия</p>

      <div v-if="error" class="error-message">{{ error }}</div>

      <form @submit.prevent="submit">
        <div class="form-group">
          <label for="username">Имя пользователя</label>
          <input id="username" v-model="username" required minlength="2" placeholder="traveler" />
        </div>
        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" v-model="email" type="email" required placeholder="you@example.com" />
        </div>
        <div class="form-group">
          <label for="password">Пароль</label>
          <input id="password" v-model="password" type="password" required minlength="6" />
        </div>
        <button type="submit" class="btn btn-primary full-width" :disabled="auth.loading">
          {{ auth.loading ? 'Регистрация...' : 'Зарегистрироваться' }}
        </button>
      </form>

      <p class="footer-link">
        Уже есть аккаунт? <RouterLink to="/login">Войти</RouterLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  justify-content: center;
  padding: 2rem 0;
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 2rem;
}

.auth-card h1 {
  margin-bottom: 0.5rem;
}

.hint {
  font-size: 0.9rem;
  color: var(--color-text-muted);
  margin-bottom: 1.5rem;
}

.full-width {
  width: 100%;
  margin-top: 0.5rem;
}

.footer-link {
  text-align: center;
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: var(--color-text-muted);
}
</style>
