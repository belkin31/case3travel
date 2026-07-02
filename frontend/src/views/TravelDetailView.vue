<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/api/client';
import { useAuthStore } from '@/stores/auth';
import RatingsDisplay from '@/components/RatingsDisplay.vue';
import type { TravelWithDetails } from '@/contracts';

const props = defineProps<{ id: string }>();
const router = useRouter();
const auth = useAuthStore();

const travel = ref<TravelWithDetails | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const isOwner = computed(() => travel.value && auth.user?.id === travel.value.user_id);

const mapUrl = computed(() => {
  if (!travel.value) return '';
  const { latitude, longitude } = travel.value;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.05}%2C${latitude - 0.03}%2C${longitude + 0.05}%2C${latitude + 0.03}&layer=mapnik&marker=${latitude}%2C${longitude}`;
});

onMounted(async () => {
  try {
    travel.value = await api.getTravel(Number(props.id));
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Ошибка загрузки';
  } finally {
    loading.value = false;
  }
});

async function remove() {
  if (!travel.value || !confirm('Удалить запись?')) return;
  try {
    await api.deleteTravel(travel.value.id);
    router.push('/my-travels');
  } catch (e) {
    alert(e instanceof Error ? e.message : 'Ошибка удаления');
  }
}
</script>

<template>
  <div class="detail">
    <div v-if="loading" class="loading">Загрузка...</div>
    <div v-else-if="error" class="error-message">{{ error }}</div>
    <template v-else-if="travel">
      <div class="detail-header">
        <div>
          <p class="author">Автор: {{ travel.username }}</p>
          <h1>{{ travel.title }}</h1>
          <p class="location">📍 {{ travel.location_name }} ({{ travel.latitude.toFixed(4) }}, {{ travel.longitude.toFixed(4) }})</p>
        </div>
        <div v-if="isOwner" class="header-actions">
          <RouterLink :to="`/edit/${travel.id}`" class="btn btn-secondary">Редактировать</RouterLink>
          <button class="btn btn-danger" @click="remove">Удалить</button>
        </div>
      </div>

      <p class="description">{{ travel.description }}</p>

      <div class="cost-block card">
        <span class="label">Стоимость путешествия</span>
        <span class="amount">{{ travel.cost.toLocaleString('ru-RU') }} ₽</span>
      </div>

      <div class="grid-2">
        <section class="card section">
          <h2>Карта</h2>
          <iframe
            :src="mapUrl"
            class="map"
            loading="lazy"
            title="Карта местоположения"
          />
        </section>

        <section class="card section">
          <RatingsDisplay
            :mobility-rating="travel.mobility_rating"
            :safety-rating="travel.safety_rating"
            :population-rating="travel.population_rating"
            :vegetation-rating="travel.vegetation_rating"
          />
        </section>
      </div>

      <section v-if="travel.images.length" class="card section">
        <h2>Изображения мест</h2>
        <div class="image-grid">
          <figure v-for="img in travel.images" :key="img.id" class="image-item">
            <img :src="img.image_url" :alt="img.caption || travel.title" loading="lazy" />
            <figcaption v-if="img.caption">{{ img.caption }}</figcaption>
          </figure>
        </div>
      </section>

      <section v-if="travel.cultural_heritage_sites.length" class="card section">
        <h2>Места культурного наследия</h2>
        <ul class="site-list">
          <li v-for="site in travel.cultural_heritage_sites" :key="site.id">
            <strong>{{ site.name }}</strong>
            <p v-if="site.description">{{ site.description }}</p>
          </li>
        </ul>
      </section>

      <section v-if="travel.places_to_visit.length" class="card section">
        <h2>Места для посещения</h2>
        <ul class="place-list">
          <li v-for="place in travel.places_to_visit" :key="place.id">
            <div class="place-header">
              <strong>{{ place.name }}</strong>
              <span :class="['badge', place.visited ? 'badge-visited' : 'badge-planned']">
                {{ place.visited ? 'Посещено' : 'Запланировано' }}
              </span>
            </div>
            <p v-if="place.description">{{ place.description }}</p>
          </li>
        </ul>
      </section>

      <p class="meta">Создано: {{ new Date(travel.created_at).toLocaleString('ru-RU') }}</p>
    </template>
  </div>
</template>

<style scoped>
.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.detail-header h1 {
  font-size: 2rem;
  margin: 0.25rem 0;
}

.author {
  color: var(--color-accent);
  font-size: 0.9rem;
}

.location {
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
  flex-shrink: 0;
}

.description {
  font-size: 1.05rem;
  margin-bottom: 1.5rem;
  line-height: 1.7;
}

.cost-block {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
}

.cost-block .label {
  color: var(--color-text-muted);
}

.cost-block .amount {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary);
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.section {
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.section h2 {
  font-size: 1.1rem;
  margin-bottom: 1rem;
}

.map {
  width: 100%;
  height: 250px;
  border: none;
  border-radius: 8px;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}

.image-item img {
  width: 100%;
  height: 160px;
  object-fit: cover;
  border-radius: 8px;
}

.image-item figcaption {
  font-size: 0.85rem;
  color: var(--color-text-muted);
  margin-top: 0.35rem;
}

.site-list, .place-list {
  list-style: none;
}

.site-list li, .place-list li {
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--color-border);
}

.site-list li:last-child, .place-list li:last-child {
  border-bottom: none;
}

.site-list p, .place-list p {
  font-size: 0.9rem;
  color: var(--color-text-muted);
  margin-top: 0.25rem;
}

.place-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.meta {
  font-size: 0.85rem;
  color: var(--color-text-muted);
  margin-top: 1rem;
}

.loading {
  text-align: center;
  padding: 3rem;
}

@media (max-width: 768px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }

  .detail-header {
    flex-direction: column;
  }
}
</style>
