<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
</script>

<template>
  <div class="app">
    <header class="header">
      <div class="container header-inner">
        <RouterLink to="/" class="logo">
          <span class="logo-icon">✈</span>
          Travel Journal
        </RouterLink>
        <nav class="nav">
          <RouterLink to="/">Все путешествия</RouterLink>
          <template v-if="auth.isAuthenticated">
            <RouterLink to="/my-travels">Мои записи</RouterLink>
            <RouterLink to="/create" class="btn btn-primary nav-cta">+ Записать</RouterLink>
            <span class="user-badge">{{ auth.user?.username }}</span>
            <button class="btn btn-secondary" @click="auth.logout()">Выйти</button>
          </template>
          <template v-else>
            <RouterLink to="/login">Вход</RouterLink>
            <RouterLink to="/register" class="btn btn-primary nav-cta">Регистрация</RouterLink>
          </template>
        </nav>
      </div>
    </header>
    <main class="main">
      <div class="container">
        <RouterView />
      </div>
    </main>
    <footer class="footer">
      <div class="container">
        <p>Travel Journal — дневник путешествий © 2025</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 1.25rem;
}

.header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}

.logo {
  font-weight: 700;
  font-size: 1.2rem;
  color: var(--color-text);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
}

.logo:hover {
  text-decoration: none;
}

.logo-icon {
  font-size: 1.4rem;
}

.nav {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav a {
  color: var(--color-text-muted);
  font-weight: 500;
  font-size: 0.9rem;
}

.nav a.router-link-active {
  color: var(--color-primary);
}

.nav-cta {
  text-decoration: none !important;
  color: white !important;
  padding: 0.45rem 1rem !important;
  font-size: 0.85rem !important;
}

.user-badge {
  font-size: 0.85rem;
  color: var(--color-text-muted);
  background: var(--color-bg);
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
}

.main {
  flex: 1;
  padding: 2rem 0;
}

.footer {
  border-top: 1px solid var(--color-border);
  padding: 1.5rem 0;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .header-inner {
    flex-direction: column;
    height: auto;
    padding: 1rem 0;
    gap: 0.75rem;
  }

  .nav {
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
