<script setup lang="ts">
import { ref, reactive } from 'vue';
import type { CreateTravelRequest } from '@/contracts';

const emit = defineEmits<{
  submit: [data: CreateTravelRequest];
}>();

defineProps<{
  loading?: boolean;
  submitLabel?: string;
}>();

const form = reactive<CreateTravelRequest>({
  title: '',
  description: '',
  location_name: '',
  latitude: 0,
  longitude: 0,
  cost: 0,
  mobility_rating: 3,
  safety_rating: 3,
  population_rating: 3,
  vegetation_rating: 3,
  images: [],
  cultural_heritage_sites: [],
  places_to_visit: [],
});

const geoLoading = ref(false);
const geoError = ref<string | null>(null);

const newImage = reactive({ image_url: '', caption: '' });
const newSite = reactive({ name: '', description: '' });
const newPlace = reactive({ name: '', description: '', visited: false });

function detectLocation() {
  if (!navigator.geolocation) {
    geoError.value = 'Геолокация не поддерживается браузером';
    return;
  }
  geoLoading.value = true;
  geoError.value = null;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      form.latitude = Number(pos.coords.latitude.toFixed(6));
      form.longitude = Number(pos.coords.longitude.toFixed(6));
      if (!form.location_name) {
        form.location_name = `${form.latitude}, ${form.longitude}`;
      }
      geoLoading.value = false;
    },
    (err) => {
      geoError.value = err.message || 'Не удалось определить местоположение';
      geoLoading.value = false;
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function addImage() {
  if (!newImage.image_url.trim()) return;
  form.images = form.images ?? [];
  form.images.push({ ...newImage });
  newImage.image_url = '';
  newImage.caption = '';
}

function removeImage(index: number) {
  form.images?.splice(index, 1);
}

function addSite() {
  if (!newSite.name.trim()) return;
  form.cultural_heritage_sites = form.cultural_heritage_sites ?? [];
  form.cultural_heritage_sites.push({ ...newSite });
  newSite.name = '';
  newSite.description = '';
}

function removeSite(index: number) {
  form.cultural_heritage_sites?.splice(index, 1);
}

function addPlace() {
  if (!newPlace.name.trim()) return;
  form.places_to_visit = form.places_to_visit ?? [];
  form.places_to_visit.push({ ...newPlace });
  newPlace.name = '';
  newPlace.description = '';
  newPlace.visited = false;
}

function removePlace(index: number) {
  form.places_to_visit?.splice(index, 1);
}

function handleSubmit() {
  emit('submit', { ...form });
}

function setFormData(data: CreateTravelRequest) {
  Object.assign(form, {
    ...data,
    images: data.images ? [...data.images] : [],
    cultural_heritage_sites: data.cultural_heritage_sites ? [...data.cultural_heritage_sites] : [],
    places_to_visit: data.places_to_visit ? [...data.places_to_visit] : [],
  });
}

defineExpose({ setFormData });
</script>

<template>
  <form class="travel-form card" @submit.prevent="handleSubmit">
    <h2>{{ submitLabel || 'Запись путешествия' }}</h2>

    <div class="form-group">
      <label for="title">Название *</label>
      <input id="title" v-model="form.title" required placeholder="Путешествие по..." />
    </div>

    <div class="form-group">
      <label for="description">Описание</label>
      <textarea id="description" v-model="form.description" rows="4" placeholder="Расскажите о поездке..." />
    </div>

    <fieldset class="fieldset">
      <legend>Местоположение *</legend>
      <div class="form-group">
        <label for="location_name">Название места</label>
        <input id="location_name" v-model="form.location_name" required placeholder="Город, страна" />
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="latitude">Широта</label>
          <input id="latitude" v-model.number="form.latitude" type="number" step="any" required />
        </div>
        <div class="form-group">
          <label for="longitude">Долгота</label>
          <input id="longitude" v-model.number="form.longitude" type="number" step="any" required />
        </div>
      </div>
      <button type="button" class="btn btn-secondary" :disabled="geoLoading" @click="detectLocation">
        {{ geoLoading ? 'Определение...' : '📍 Определить моё местоположение' }}
      </button>
      <p v-if="geoError" class="geo-error">{{ geoError }}</p>
    </fieldset>

    <div class="form-group">
      <label for="cost">Стоимость путешествия (₽)</label>
      <input id="cost" v-model.number="form.cost" type="number" min="0" step="0.01" />
    </div>

    <fieldset class="fieldset">
      <legend>Оценки (1–5) *</legend>
      <div class="form-row">
        <div class="form-group">
          <label for="mobility">Удобство передвижения</label>
          <input id="mobility" v-model.number="form.mobility_rating" type="number" min="1" max="5" required />
        </div>
        <div class="form-group">
          <label for="safety">Безопасность</label>
          <input id="safety" v-model.number="form.safety_rating" type="number" min="1" max="5" required />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label for="population">Населённость</label>
          <input id="population" v-model.number="form.population_rating" type="number" min="1" max="5" required />
        </div>
        <div class="form-group">
          <label for="vegetation">Растительность</label>
          <input id="vegetation" v-model.number="form.vegetation_rating" type="number" min="1" max="5" required />
        </div>
      </div>
    </fieldset>

    <fieldset class="fieldset">
      <legend>Изображения мест</legend>
      <div class="form-row">
        <div class="form-group">
          <label>URL изображения</label>
          <input v-model="newImage.image_url" placeholder="https://..." />
        </div>
        <div class="form-group">
          <label>Подпись</label>
          <input v-model="newImage.caption" placeholder="Описание фото" />
        </div>
      </div>
      <button type="button" class="btn btn-secondary" @click="addImage">Добавить изображение</button>
      <ul v-if="form.images?.length" class="item-list">
        <li v-for="(img, i) in form.images" :key="i">
          {{ img.caption || img.image_url }}
          <button type="button" class="btn-remove" @click="removeImage(i)">×</button>
        </li>
      </ul>
    </fieldset>

    <fieldset class="fieldset">
      <legend>Места культурного наследия</legend>
      <div class="form-row">
        <div class="form-group">
          <label>Название</label>
          <input v-model="newSite.name" placeholder="Музей, памятник..." />
        </div>
        <div class="form-group">
          <label>Описание</label>
          <input v-model="newSite.description" />
        </div>
      </div>
      <button type="button" class="btn btn-secondary" @click="addSite">Добавить объект</button>
      <ul v-if="form.cultural_heritage_sites?.length" class="item-list">
        <li v-for="(site, i) in form.cultural_heritage_sites" :key="i">
          {{ site.name }}
          <button type="button" class="btn-remove" @click="removeSite(i)">×</button>
        </li>
      </ul>
    </fieldset>

    <fieldset class="fieldset">
      <legend>Места для посещения</legend>
      <div class="form-row">
        <div class="form-group">
          <label>Название</label>
          <input v-model="newPlace.name" />
        </div>
        <div class="form-group">
          <label>Описание</label>
          <input v-model="newPlace.description" />
        </div>
      </div>
      <label class="checkbox-label">
        <input v-model="newPlace.visited" type="checkbox" /> Уже посещено
      </label>
      <button type="button" class="btn btn-secondary" @click="addPlace">Добавить место</button>
      <ul v-if="form.places_to_visit?.length" class="item-list">
        <li v-for="(place, i) in form.places_to_visit" :key="i">
          {{ place.name }} {{ place.visited ? '✓' : '' }}
          <button type="button" class="btn-remove" @click="removePlace(i)">×</button>
        </li>
      </ul>
    </fieldset>

    <button type="submit" class="btn btn-primary submit-btn" :disabled="loading">
      {{ loading ? 'Сохранение...' : (submitLabel || 'Сохранить') }}
    </button>
  </form>
</template>

<style scoped>
.travel-form {
  padding: 2rem;
  max-width: 720px;
  margin: 0 auto;
}

.travel-form h2 {
  margin-bottom: 1.5rem;
}

.fieldset {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin-bottom: 1.25rem;
}

.fieldset legend {
  font-weight: 600;
  padding: 0 0.5rem;
}

.geo-error {
  color: var(--color-danger);
  font-size: 0.85rem;
  margin-top: 0.5rem;
}

.item-list {
  list-style: none;
  margin-top: 0.75rem;
}

.item-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 0.9rem;
}

.btn-remove {
  background: none;
  border: none;
  color: var(--color-danger);
  font-size: 1.2rem;
  padding: 0 0.5rem;
  cursor: pointer;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0.5rem 0;
  font-size: 0.9rem;
}

.checkbox-label input {
  width: auto;
}

.submit-btn {
  width: 100%;
  margin-top: 0.5rem;
  padding: 0.85rem;
  font-size: 1rem;
}
</style>
