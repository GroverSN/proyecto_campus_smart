import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as SecureStore from 'expo-secure-store';
import { setUnauthorizedHandler, TOKEN_STORAGE_KEY } from '../services/apiClient';
import { authService, RegisterPayload } from '../services/authService';
import { UsuarioAuth } from '../types/api';

interface AuthContextValue {
  user: UsuarioAuth | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  hasPermission: (permiso: string) => boolean;
  hasRole: (rol: string) => boolean;
  login: (correo: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UsuarioAuth | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(async () => {
    await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const me = await authService.me();
    setUser(me);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const storedToken = await SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
        if (!storedToken) {
          return;
        }
        const me = await authService.me();
        if (active) setUser(me);
      } catch {
        await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (correo: string, password: string) => {
    const res = await authService.login(correo, password);
    await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, res.accessToken);
    setUser(res.usuario);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await authService.register(payload);
    await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, res.accessToken);
    setUser(res.usuario);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Aun si el token expiro, limpiamos la sesion local.
    } finally {
      await clearSession();
    }
  }, [clearSession]);

  const hasPermission = useCallback(
    (permiso: string) => (user?.permisos ?? []).includes(permiso),
    [user],
  );

  const hasRole = useCallback(
    (rol: string) => (user?.roles ?? []).includes(rol),
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      hasPermission,
      hasRole,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [
      user,
      isLoading,
      hasPermission,
      hasRole,
      login,
      register,
      logout,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe utilizarse dentro de AuthProvider');
  }
  return ctx;
}
