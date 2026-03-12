import axios from 'axios';
import type {
  User,
  InventoryItem,
  InventoryPaginatedResponse,
  InventorySummary,
  MealsPaginatedResponse,
  Meal,
  MealSuggestion,
  DietaryRestriction,
  CreateInventoryItemDto,
  UpdateInventoryItemDto,
  CreateMealDto,
  UpdateMealDto,
  RegisterDto,
  LoginDto,
} from '../types';

const apiClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export const authApi = {
  register: (data: RegisterDto) =>
    apiClient.post<{ user: User }>('/auth/register', data),
  login: (data: LoginDto) =>
    apiClient.post<{ user: User }>('/auth/login', data),
  logout: () =>
    apiClient.post('/auth/logout'),
  me: () =>
    apiClient.get<{ user: User }>('/auth/me'),
};

export const inventoryApi = {
  getItems: (params?: { page?: number; limit?: number; category?: string; sortBy?: string; sortOrder?: string }) =>
    apiClient.get<InventoryPaginatedResponse>('/inventory', { params }),
  addItem: (data: CreateInventoryItemDto) =>
    apiClient.post<InventoryItem>('/inventory', data),
  updateItem: (id: string, data: UpdateInventoryItemDto) =>
    apiClient.put<InventoryItem>(`/inventory/${id}`, data),
  deleteItem: (id: string) =>
    apiClient.delete(`/inventory/${id}`),
  getExpiringSoon: (days?: number) =>
    apiClient.get<{ items: InventoryItem[]; count: number }>('/inventory/expiring-soon', { params: { days } }),
  getSummary: () =>
    apiClient.get<InventorySummary>('/inventory/summary'),
};

export const mealsApi = {
  getMeals: (params?: { page?: number; limit?: number; dietary?: string }) =>
    apiClient.get<MealsPaginatedResponse>('/meals', { params }),
  getMealById: (id: string) =>
    apiClient.get<Meal>(`/meals/${id}`),
  getSuggestions: () =>
    apiClient.get<{ suggestions: MealSuggestion[] }>('/meals/suggest'),
  getMyRecipes: () =>
    apiClient.get<{ meals: Meal[]; count: number }>('/meals/my-recipes'),
  createMeal: (data: CreateMealDto) =>
    apiClient.post<Meal>('/meals', data),
  updateMeal: (id: string, data: UpdateMealDto) =>
    apiClient.put<Meal>(`/meals/${id}`, data),
  deleteMeal: (id: string) =>
    apiClient.delete(`/meals/${id}`),
};

export const dietaryApi = {
  getRestrictions: () =>
    apiClient.get<{ restrictions: DietaryRestriction[] }>('/dietary/restrictions'),
  addRestriction: (type: string, severity?: string) =>
    apiClient.post<DietaryRestriction>('/dietary/restrictions', { type, severity }),
  removeRestriction: (id: string) =>
    apiClient.delete(`/dietary/restrictions/${id}`),
  getCompatibleMeals: () =>
    apiClient.get<{ meals: Meal[]; count: number }>('/dietary/compatible-meals'),
};
