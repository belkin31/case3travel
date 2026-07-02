/**
 * Доменные контракты фронтенда.
 * Соответствуют типам backend/src/types/index.ts и ответам API-хэндлеров.
 */

export interface UserPublic {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface TravelRatings {
  mobility_rating: number;
  safety_rating: number;
  population_rating: number;
  vegetation_rating: number;
}

export interface TravelLocation {
  location_name: string;
  latitude: number;
  longitude: number;
}

export interface TravelImage {
  id: number;
  travel_id: number;
  image_url: string;
  caption: string;
}

export interface CulturalHeritageSite {
  id: number;
  travel_id: number;
  name: string;
  description: string;
}

export interface PlaceToVisit {
  id: number;
  travel_id: number;
  name: string;
  description: string;
  visited: number;
}

export interface Travel extends TravelLocation, TravelRatings {
  id: number;
  user_id: number;
  title: string;
  description: string;
  cost: number;
  created_at: string;
  updated_at: string;
}

export interface TravelWithDetails extends Travel {
  username: string;
  images: TravelImage[];
  cultural_heritage_sites: CulturalHeritageSite[];
  places_to_visit: PlaceToVisit[];
}

export interface CreateTravelImageInput {
  image_url: string;
  caption?: string;
}

export interface CreateCulturalHeritageInput {
  name: string;
  description?: string;
}

export interface CreatePlaceToVisitInput {
  name: string;
  description?: string;
  visited?: boolean;
}

export interface CreateTravelRequest extends TravelLocation, TravelRatings {
  title: string;
  description: string;
  cost: number;
  images?: CreateTravelImageInput[];
  cultural_heritage_sites?: CreateCulturalHeritageInput[];
  places_to_visit?: CreatePlaceToVisitInput[];
}

export type UpdateTravelRequest = Partial<CreateTravelRequest>;

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: UserPublic;
}

export interface ApiError {
  error: string;
}

export const RATING_LABELS: Record<keyof TravelRatings, string> = {
  mobility_rating: 'Удобство передвижения',
  safety_rating: 'Безопасность',
  population_rating: 'Населённость',
  vegetation_rating: 'Растительность',
};
