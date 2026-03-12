import { createContext, useContext, useReducer, useEffect, useCallback, type ReactNode } from 'react';
import { authApi } from '../services/api';
import type { User, RegisterDto, LoginDto } from '../types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

type AuthAction =
  | { type: 'SET_USER'; payload: User }
  | { type: 'CLEAR_USER' }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: AuthState = {
  user: null,
  isLoading: true,
  isAuthenticated: false,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'SET_USER':
      return { user: action.payload, isLoading: false, isAuthenticated: true };
    case 'CLEAR_USER':
      return { user: null, isLoading: false, isAuthenticated: false };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
};

interface AuthContextValue extends AuthState {
  login: (data: LoginDto) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await authApi.me();
        dispatch({ type: 'SET_USER', payload: response.data.user });
      } catch {
        dispatch({ type: 'CLEAR_USER' });
      }
    };
    restoreSession();
  }, []);

  const login = useCallback(async (data: LoginDto) => {
    const response = await authApi.login(data);
    dispatch({ type: 'SET_USER', payload: response.data.user });
  }, []);

  const register = useCallback(async (data: RegisterDto) => {
    const response = await authApi.register(data);
    dispatch({ type: 'SET_USER', payload: response.data.user });
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    dispatch({ type: 'CLEAR_USER' });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
