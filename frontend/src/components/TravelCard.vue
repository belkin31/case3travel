<script setup lang="ts">
import type { TravelWithDetails } from '@/contracts';
import { RATING_LABELS } from '@/contracts';
import { computed } from 'vue';
import { RouterLink } from 'vue-router';

const props = defineProps<{
  travel: TravelWithDetails;
  showAuthor?: boolean;
}>();

const coverImage = computed(() => props.travel.images[0]?.image_url);

const ratingEntries = computed(() =>
  (Object.keys(RATING_LABELS) as Array<keyof typeof RATING_LABELS>).map((key) => ({
    key,
    label: RATING_LABELS[key],
    value: props.travel[key],
  }))
);
</script>

<template>
  <article class="travel-card card">
    <RouterLink :to="`/travels/${travel.id}`" class="card-link">
      <div class="card-image" :style="coverImage ? { backgroundImage: `url(${coverImage})` } : {}">
        <div v-if="!coverImage" class="no-image">🌍</div>
        <div class="card-overlay">
          <span class="location">📍 {{ travel.location_name }}</span>
        </div>
      </div>
      <div class="card-body">
        <h3>{{ travel.title }}</h3>
        <p v-if="showAuthor" class="author">Автор: {{ travel.username }}</p>
        <p class="description">{{ travel.description }}</p>
        <div class="meta">
          <span class="cost">{{ travel.cost.toLocaleString('ru-RU') }} ₽</span>
          <span class="date">{{ new Date(travel.created_at).toLocaleDateString('ru-RU') }}</span>
        </div>
        <div class="ratings-preview">
          <div v-for="r in ratingEntries" :key="r.key" class="rating-bar">
            <span class="label">{{ r.label }}</span>
            <div class="bar"><div class="fill" :style="{ width: `${r.value * 20}%` }" /></div>
            <span class="value">{{ r.value }}</span>
          </div>
        </div>
      </div>
    </RouterLink>
  </article>
</template>

<style scoped>
.travel-card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.travel-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.card-link {
  display: block;
  color: inherit;
  text-decoration: none;
}

.card-image {
  height: 180px;
  background-size: cover;
  background-position: center;
  background-color: #d4e8df;
  position: relative;
}

.no-image {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 3rem;
}

.card-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 0.75rem 1rem;
  background: linear-gradient(transparent, rgba(0,0,0,0.6));
}

.location {
  color: white;
  font-size: 0.85rem;
  font-weight: 500;
}

.card-body {
  padding: 1.25rem;
}

.card-body h3 {
  font-size: 1.15rem;
  margin-bottom: 0.35rem;
}

.author {
  font-size: 0.85rem;
  color: var(--color-accent);
  margin-bottom: 0.5rem;
}

.description {
  font-size: 0.9rem;
  color: var(--color-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 0.75rem;
}

.meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  margin-bottom: 0.75rem;
}

.cost {
  font-weight: 700;
  color: var(--color-primary);
}

.date {
  color: var(--color-text-muted);
}

.ratings-preview .rating-bar .label {
  min-width: 120px;
  font-size: 0.75rem;
}
</style>
