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
    travels.value = await api.getMyTravels();
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Ошибка загрузки';
  } finally {
    loading.value = false;
  }
});

async function remove(id: number) {
  if (!confirm('Удалить запись о путешествии?')) return;
  try {
    await api.deleteTravel(id);
    travels.value = travels.value.filter((t) => t.id !== id);
  } catch (e) {
    alert(e instanceof Error ? e.message : 'Ошибка удаления');
  }
}
</script>

<template>
  <div class="my-travels">
    <div class="page-header">
      <h1>Мои путешествия</h1>
      <RouterLink to="/create" class="btn btn-primary">+ Новая запись</RouterLink>
    </div>

    <div v-if="loading" class="loading">Загрузка...</div>
    <div v-else-if="error" class="error-message">{{ error }}</div>
    <div v-else-if="travels.length === 0" class="empty card">
      <p>У вас пока нет записей</p>
      <RouterLink to="/create" class="btn btn-primary">Записать первое путешествие</RouterLink>
    </div>
    <div v-else class="list">
      <div v-for="travel in travels" :key="travel.id" class="list-item">
        <TravelCard :travel="travel" />
        <div class="actions">
          <RouterLink :to="`/edit/${travel.id}`" class="btn btn-secondary">Редактировать</RouterLink>
          <button class="btn btn-danger" @click="remove(travel.id)">Удалить</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 1.8rem;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.list-item .actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 0.75rem;
}

.empty {
  text-align: center;
  padding: 3rem;
}

.empty p {
  margin-bottom: 1rem;
  color: var(--color-text-muted);
}

.loading {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-muted);
}
</style>
