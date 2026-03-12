import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';
import { inventoryApi } from '../services/api';
import type { InventoryItem, CreateInventoryItemDto, UpdateInventoryItemDto, InventorySummary } from '../types';

interface Pagination {
  page: number;
  totalPages: number;
  total: number;
}

interface InventoryState {
  items: InventoryItem[];
  expiringSoon: InventoryItem[];
  summary: InventorySummary | null;
  isLoading: boolean;
  error: string | null;
  pagination: Pagination;
}

type InventoryAction =
  | { type: 'SET_ITEMS'; payload: { items: InventoryItem[]; pagination: Pagination } }
  | { type: 'ADD_ITEM'; payload: InventoryItem }
  | { type: 'UPDATE_ITEM'; payload: InventoryItem }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'SET_EXPIRING'; payload: InventoryItem[] }
  | { type: 'SET_SUMMARY'; payload: InventorySummary }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: InventoryState = {
  items: [],
  expiringSoon: [],
  summary: null,
  isLoading: false,
  error: null,
  pagination: { page: 1, totalPages: 1, total: 0 },
};

const inventoryReducer = (state: InventoryState, action: InventoryAction): InventoryState => {
  switch (action.type) {
    case 'SET_ITEMS':
      return { ...state, items: action.payload.items, pagination: action.payload.pagination, isLoading: false, error: null };
    case 'ADD_ITEM':
      return { ...state, items: [action.payload, ...state.items] };
    case 'UPDATE_ITEM':
      return { ...state, items: state.items.map((i) => i.id === action.payload.id ? action.payload : i) };
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((i) => i.id !== action.payload) };
    case 'SET_EXPIRING':
      return { ...state, expiringSoon: action.payload };
    case 'SET_SUMMARY':
      return { ...state, summary: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    default:
      return state;
  }
};

interface InventoryContextValue extends InventoryState {
  fetchItems: (params?: { page?: number; limit?: number; category?: string; sortBy?: string; sortOrder?: string }) => Promise<void>;
  addItem: (data: CreateInventoryItemDto) => Promise<void>;
  updateItem: (id: string, data: UpdateInventoryItemDto) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  fetchExpiringSoon: () => Promise<void>;
  fetchSummary: () => Promise<void>;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export const useInventory = (): InventoryContextValue => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return context;
};

export const InventoryProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(inventoryReducer, initialState);

  const fetchItems = useCallback(async (params?: { page?: number; limit?: number; category?: string; sortBy?: string; sortOrder?: string }) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await inventoryApi.getItems(params);
      const { items, total, page, totalPages } = response.data;
      dispatch({ type: 'SET_ITEMS', payload: { items, pagination: { total, page, totalPages } } });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load inventory' });
    }
  }, []);

  const addItem = useCallback(async (data: CreateInventoryItemDto) => {
    const response = await inventoryApi.addItem(data);
    dispatch({ type: 'ADD_ITEM', payload: response.data });
  }, []);

  const updateItem = useCallback(async (id: string, data: UpdateInventoryItemDto) => {
    const response = await inventoryApi.updateItem(id, data);
    dispatch({ type: 'UPDATE_ITEM', payload: response.data });
  }, []);

  const deleteItem = useCallback(async (id: string) => {
    await inventoryApi.deleteItem(id);
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  }, []);

  const fetchExpiringSoon = useCallback(async () => {
    try {
      const response = await inventoryApi.getExpiringSoon();
      dispatch({ type: 'SET_EXPIRING', payload: response.data.items });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load expiring items' });
    }
  }, []);

  const fetchSummary = useCallback(async () => {
    try {
      const response = await inventoryApi.getSummary();
      dispatch({ type: 'SET_SUMMARY', payload: response.data });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load summary' });
    }
  }, []);

  return (
    <InventoryContext.Provider value={{ ...state, fetchItems, addItem, updateItem, deleteItem, fetchExpiringSoon, fetchSummary }}>
      {children}
    </InventoryContext.Provider>
  );
};
