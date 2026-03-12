import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';
import { mealsApi } from '../services/api';
import type { Meal, MealSuggestion, CreateMealDto, UpdateMealDto } from '../types';

interface MealState {
  meals: Meal[];
  suggestions: MealSuggestion[];
  myRecipes: Meal[];
  isLoading: boolean;
  suggestionsLoading: boolean;
  error: string | null;
}

type MealAction =
  | { type: 'SET_MEALS'; payload: Meal[] }
  | { type: 'SET_SUGGESTIONS'; payload: MealSuggestion[] }
  | { type: 'SET_MY_RECIPES'; payload: Meal[] }
  | { type: 'ADD_RECIPE'; payload: Meal }
  | { type: 'UPDATE_RECIPE'; payload: Meal }
  | { type: 'REMOVE_RECIPE'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SUGGESTIONS_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: MealState = {
  meals: [],
  suggestions: [],
  myRecipes: [],
  isLoading: false,
  suggestionsLoading: false,
  error: null,
};

const mealReducer = (state: MealState, action: MealAction): MealState => {
  switch (action.type) {
    case 'SET_MEALS':
      return { ...state, meals: action.payload, isLoading: false, error: null };
    case 'SET_SUGGESTIONS':
      return { ...state, suggestions: action.payload, suggestionsLoading: false };
    case 'SET_MY_RECIPES':
      return { ...state, myRecipes: action.payload, isLoading: false };
    case 'ADD_RECIPE':
      return { ...state, myRecipes: [action.payload, ...state.myRecipes] };
    case 'UPDATE_RECIPE':
      return { ...state, myRecipes: state.myRecipes.map((m) => m.id === action.payload.id ? action.payload : m) };
    case 'REMOVE_RECIPE':
      return { ...state, myRecipes: state.myRecipes.filter((m) => m.id !== action.payload) };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_SUGGESTIONS_LOADING':
      return { ...state, suggestionsLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false, suggestionsLoading: false };
    default:
      return state;
  }
};

interface MealContextValue extends MealState {
  fetchMeals: (params?: { page?: number; limit?: number; dietary?: string }) => Promise<void>;
  fetchSuggestions: () => Promise<void>;
  fetchMyRecipes: () => Promise<void>;
  createMeal: (data: CreateMealDto) => Promise<void>;
  updateMeal: (id: string, data: UpdateMealDto) => Promise<void>;
  deleteMeal: (id: string) => Promise<void>;
}

const MealContext = createContext<MealContextValue | null>(null);

export const useMeals = (): MealContextValue => {
  const context = useContext(MealContext);
  if (!context) {
    throw new Error('useMeals must be used within MealProvider');
  }
  return context;
};

export const MealProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(mealReducer, initialState);

  const fetchMeals = useCallback(async (params?: { page?: number; limit?: number; dietary?: string }) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await mealsApi.getMeals(params);
      dispatch({ type: 'SET_MEALS', payload: response.data.meals });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load meals' });
    }
  }, []);

  const fetchSuggestions = useCallback(async () => {
    dispatch({ type: 'SET_SUGGESTIONS_LOADING', payload: true });
    try {
      const response = await mealsApi.getSuggestions();
      dispatch({ type: 'SET_SUGGESTIONS', payload: response.data.suggestions });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load suggestions' });
    }
  }, []);

  const fetchMyRecipes = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await mealsApi.getMyRecipes();
      dispatch({ type: 'SET_MY_RECIPES', payload: response.data.meals });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load your recipes' });
    }
  }, []);

  const createMeal = useCallback(async (data: CreateMealDto) => {
    const response = await mealsApi.createMeal(data);
    dispatch({ type: 'ADD_RECIPE', payload: response.data });
  }, []);

  const updateMeal = useCallback(async (id: string, data: UpdateMealDto) => {
    const response = await mealsApi.updateMeal(id, data);
    dispatch({ type: 'UPDATE_RECIPE', payload: response.data });
  }, []);

  const deleteMeal = useCallback(async (id: string) => {
    await mealsApi.deleteMeal(id);
    dispatch({ type: 'REMOVE_RECIPE', payload: id });
  }, []);

  return (
    <MealContext.Provider value={{ ...state, fetchMeals, fetchSuggestions, fetchMyRecipes, createMeal, updateMeal, deleteMeal }}>
      {children}
    </MealContext.Provider>
  );
};
