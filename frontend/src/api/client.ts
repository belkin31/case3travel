import type {
  AuthResponse,
  CreateTravelRequest,
  LoginRequest,
  RegisterRequest,
  TravelWithDetails,
  UpdateTravelRequest,
  UserPublic,
  ApiError,
} from '@/contracts';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error((data as ApiError).error || 'Ошибка запроса');
  }

  return data as T;
}

export const api = {
  register(body: RegisterRequest): Promise<AuthResponse> {
    return request('/auth/register', { method: 'POST', body: JSON.stringify(body) });
  },

  login(body: LoginRequest): Promise<AuthResponse> {
    return request('/auth/login', { method: 'POST', body: JSON.stringify(body) });
  },

  me(): Promise<UserPublic> {
    return request('/auth/me');
  },

  getTravels(): Promise<TravelWithDetails[]> {
    return request('/travels');
  },

  getMyTravels(): Promise<TravelWithDetails[]> {
    return request('/travels/my');
  },

  getTravel(id: number): Promise<TravelWithDetails> {
    return request(`/travels/${id}`);
  },

  createTravel(body: CreateTravelRequest): Promise<TravelWithDetails> {
    return request('/travels', { method: 'POST', body: JSON.stringify(body) });
  },

  updateTravel(id: number, body: UpdateTravelRequest): Promise<TravelWithDetails> {
    return request(`/travels/${id}`, { method: 'PUT', body: JSON.stringify(body) });
  },

  deleteTravel(id: number): Promise<void> {
    return request(`/travels/${id}`, { method: 'DELETE' });
  },
};
