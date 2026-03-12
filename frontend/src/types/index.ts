export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  dietaryRestrictions?: DietaryRestriction[];
}

export interface InventoryItem {
  id: string;
  userId: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  expirationDate: string | null;
  purchaseDate: string;
  cost: number | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Meal {
  id: string;
  name: string;
  description: string;
  instructions: string;
  servings: number;
  prepTime: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  imageUrl: string | null;
  dietaryTags: string[];
  createdBy: string | null;
  ingredients: MealIngredient[];
  createdAt: string;
  updatedAt: string;
}

export interface MealIngredient {
  id: string;
  mealId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
}

export interface MealSuggestion {
  meal: Meal;
  availabilityScore: number;
  missingIngredients: string[];
}

export interface DietaryRestriction {
  id: string;
  userId: string;
  type: string;
  severity: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface InventoryPaginatedResponse {
  items: InventoryItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface MealsPaginatedResponse {
  meals: Meal[];
  total: number;
  page: number;
  totalPages: number;
}

export interface InventorySummary {
  totalItems: number;
  expiringSoonCount: number;
  categoryBreakdown: Record<string, number>;
}

export interface CreateInventoryItemDto {
  name: string;
  quantity: number;
  unit: string;
  category: string;
  expirationDate?: string;
  purchaseDate?: string;
  cost?: number;
  notes?: string;
}

export interface UpdateInventoryItemDto {
  name?: string;
  quantity?: number;
  unit?: string;
  category?: string;
  expirationDate?: string;
  cost?: number;
  notes?: string;
}

export interface CreateMealDto {
  name: string;
  description: string;
  instructions: string;
  servings: number;
  prepTime: number;
  cookTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  dietaryTags: string[];
  ingredients: Array<{ ingredientName: string; quantity: number; unit: string }>;
}

export interface UpdateMealDto {
  name?: string;
  description?: string;
  instructions?: string;
  servings?: number;
  prepTime?: number;
  cookTime?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  dietaryTags?: string[];
  ingredients?: Array<{ ingredientName: string; quantity: number; unit: string }>;
}

export interface RegisterDto {
  email: string;
  password: string;
  name: string;
}

export interface LoginDto {
  email: string;
  password: string;
}
