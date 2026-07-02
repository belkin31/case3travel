<script setup lang="ts">
import { RATING_LABELS } from '@/contracts';
import { computed } from 'vue';

const props = defineProps<{
  mobilityRating: number;
  safetyRating: number;
  populationRating: number;
  vegetationRating: number;
}>();

const ratings = computed(() => [
  { key: 'mobility_rating' as const, label: RATING_LABELS.mobility_rating, value: props.mobilityRating },
  { key: 'safety_rating' as const, label: RATING_LABELS.safety_rating, value: props.safetyRating },
  { key: 'population_rating' as const, label: RATING_LABELS.population_rating, value: props.populationRating },
  { key: 'vegetation_rating' as const, label: RATING_LABELS.vegetation_rating, value: props.vegetationRating },
]);
</script>

<template>
  <div class="ratings-block">
    <h4>Оценки места</h4>
    <div v-for="r in ratings" :key="r.key" class="rating-bar">
      <span class="label">{{ r.label }}</span>
      <div class="bar"><div class="fill" :style="{ width: `${r.value * 20}%` }" /></div>
      <span class="value">{{ r.value }}/5</span>
    </div>
  </div>
</template>

<style scoped>
.ratings-block h4 {
  margin-bottom: 0.75rem;
  font-size: 0.95rem;
}
</style>
