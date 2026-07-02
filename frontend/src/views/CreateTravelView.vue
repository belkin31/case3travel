<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/api/client';
import TravelForm from '@/components/TravelForm.vue';
import type { CreateTravelRequest } from '@/contracts';

const router = useRouter();
const loading = ref(false);
const error = ref<string | null>(null);

async function handleSubmit(data: CreateTravelRequest) {
  loading.value = true;
  error.value = null;
  try {
    const travel = await api.createTravel(data);
    router.push(`/travels/${travel.id}`);
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Ошибка сохранения';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div>
    <h1 class="page-title">Записать путешествие</h1>
    <div v-if="error" class="error-message">{{ error }}</div>
    <TravelForm submit-label="Создать запись" :loading="loading" @submit="handleSubmit" />
  </div>
</template>

<style scoped>
.page-title {
  text-align: center;
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
}
</style>
