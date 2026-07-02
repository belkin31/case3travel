<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { api } from '@/api/client';
import TravelCard from '@/components/TravelCard.vue';
import type { TravelWithDetails } from '@/contracts';

const travels = ref<TravelWithDetails[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
  try {
    travels.value = await api.getTravels();
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Ошибка загрузки';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="home">
    <section class="hero">
      <h1>Дневник путешествий</h1>
      <p>Записывайте свои поездки и открывайте мир через истории других путешественников</p>
    </section>

    <div v-if="loading" class="loading">Загрузка путешествий...</div>
    <div v-else-if="error" class="error-message">{{ error }}</div>
    <div v-else-if="travels.length === 0" class="empty">Пока нет записей о путешествиях</div>
    <div v-else class="grid">
      <TravelCard
        v-for="travel in travels"
        :key="travel.id"
        :travel="travel"
        show-author
      />
    </div>
  </div>
</template>

<style scoped>
.hero {
  text-align: center;
  margin-bottom: 2.5rem;
}

.hero h1 {
  font-size: 2.2rem;
  margin-bottom: 0.5rem;
  color: var(--color-primary);
}

.hero p {
  color: var(--color-text-muted);
  font-size: 1.05rem;
  max-width: 560px;
  margin: 0 auto;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
}

.loading, .empty {
  text-align: center;
  padding: 3rem;
  color: var(--color-text-muted);
}
</style>
