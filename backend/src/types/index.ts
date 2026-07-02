export interface User {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface UserPublic {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface Travel {
  id: number;
  user_id: number;
  title: string;
  description: string;
  location_name: string;
  latitude: number;
  longitude: number;
  cost: number;
  mobility_rating: number;
  safety_rating: number;
  population_rating: number;
  vegetation_rating: number;
  created_at: string;
  updated_at: string;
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

export interface TravelWithDetails extends Travel {
  username: string;
  images: TravelImage[];
  cultural_heritage_sites: CulturalHeritageSite[];
  places_to_visit: PlaceToVisit[];
}

export interface CreateTravelBody {
  title: string;
  description: string;
  location_name: string;
  latitude: number;
  longitude: number;
  cost: number;
  mobility_rating: number;
  safety_rating: number;
  population_rating: number;
  vegetation_rating: number;
  images?: Array<{ image_url: string; caption?: string }>;
  cultural_heritage_sites?: Array<{ name: string; description?: string }>;
  places_to_visit?: Array<{ name: string; description?: string; visited?: boolean }>;
}

export interface UpdateTravelBody extends Partial<CreateTravelBody> {}

export interface RegisterBody {
  username: string;
  email: string;
  password: string;
}

export interface LoginBody {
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
