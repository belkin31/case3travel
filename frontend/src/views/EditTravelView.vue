<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/api/client';
import TravelForm from '@/components/TravelForm.vue';
import type { CreateTravelRequest } from '@/contracts';

const props = defineProps<{ id: string }>();
const router = useRouter();
const formRef = ref<InstanceType<typeof TravelForm> | null>(null);
const loading = ref(false);
const pageLoading = ref(true);
const error = ref<string | null>(null);

onMounted(async () => {
  try {
    const travel = await api.getTravel(Number(props.id));
    formRef.value?.setFormData({
      title: travel.title,
      description: travel.description,
      location_name: travel.location_name,
      latitude: travel.latitude,
      longitude: travel.longitude,
      cost: travel.cost,
      mobility_rating: travel.mobility_rating,
      safety_rating: travel.safety_rating,
      population_rating: travel.population_rating,
      vegetation_rating: travel.vegetation_rating,
      images: travel.images.map((i) => ({ image_url: i.image_url, caption: i.caption })),
      cultural_heritage_sites: travel.cultural_heritage_sites.map((s) => ({
        name: s.name,
        description: s.description,
      })),
      places_to_visit: travel.places_to_visit.map((p) => ({
        name: p.name,
        description: p.description,
        visited: !!p.visited,
      })),
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Ошибка загрузки';
  } finally {
    pageLoading.value = false;
  }
});

async function handleSubmit(data: CreateTravelRequest) {
  loading.value = true;
  error.value = null;
  try {
    const travel = await api.updateTravel(Number(props.id), data);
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
    <h1 class="page-title">Редактировать путешествие</h1>
    <div v-if="pageLoading" class="loading">Загрузка...</div>
    <template v-else>
      <div v-if="error" class="error-message">{{ error }}</div>
      <TravelForm
        ref="formRef"
        submit-label="Сохранить изменения"
        :loading="loading"
        @submit="handleSubmit"
      />
    </template>
  </div>
</template>

<style scoped>
.page-title {
  text-align: center;
  margin-bottom: 1.5rem;
  font-size: 1.8rem;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: var(--color-text-muted);
}
</style>
