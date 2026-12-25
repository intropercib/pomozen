import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLynxGlobalEventListener,
  useMemo,
  useReducer,
  useState,
} from '@lynx-js/react';
import { storageAdapter } from '../services/storageAdapter.js';
import { DEFAULT_SETTINGS, initialAppState, appReducer } from './appReducer.js';

export const SETTINGS_STORAGE_KEY = 'pomozen:settings:v1';
export const SESSIONS_STORAGE_KEY = 'pomozen:sessions:v1';
export { DEFAULT_SETTINGS, appReducer };

function resolveSystemTheme() {
  try {
    const sys =
      typeof SystemInfo !== 'undefined'
        ? SystemInfo
        : typeof lynx !== 'undefined'
          ? lynx?.SystemInfo
          : null;
    if (sys) {
      if (sys.appTheme === 'light' || sys.theme === 'light') return 'light';
      if (sys.appTheme === 'dark' || sys.theme === 'dark') return 'dark';
      if (typeof sys.darkMode === 'boolean')
        return sys.darkMode ? 'dark' : 'light';
    }

    const gp = typeof lynx !== 'undefined' ? lynx?.__globalProps : null;
    if (gp) {
      if (gp.appTheme === 'light' || gp.theme === 'light') return 'light';
      if (gp.appTheme === 'dark' || gp.theme === 'dark') return 'dark';
      if (typeof gp.darkMode === 'boolean')
        return gp.darkMode ? 'dark' : 'light';
      if (typeof gp.isDarkMode === 'boolean')
        return gp.isDarkMode ? 'dark' : 'light';
    }

    if (typeof globalThis !== 'undefined' && globalThis.matchMedia) {
      return globalThis.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
    }
  } catch {
    // Fallback
  }
  return 'dark';
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialAppState);
  const [systemTheme, setSystemTheme] = useState(() => resolveSystemTheme());

  useLynxGlobalEventListener('onShow', () => {
    setSystemTheme(resolveSystemTheme());
  });

  useEffect(() => {
    let cancelled = false;
    async function hydrate() {
      const [settings, sessions] = await Promise.all([
        storageAdapter.getJSON(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS),
        storageAdapter.getJSON(SESSIONS_STORAGE_KEY, []),
      ]);
      if (!cancelled) {
        dispatch({ type: 'HYDRATE', payload: { settings, sessions } });
      }
    }
    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    storageAdapter.setJSON(SETTINGS_STORAGE_KEY, state.settings);
  }, [state.hydrated, state.settings]);

  useEffect(() => {
    if (!state.hydrated) return;
    storageAdapter.setJSON(SESSIONS_STORAGE_KEY, state.sessions);
  }, [state.hydrated, state.sessions]);

  const navigate = useCallback((screen) => {
    dispatch({ type: 'NAVIGATE', screen });
  }, []);

  const updateSettings = useCallback((patch) => {
    dispatch({ type: 'UPDATE_SETTINGS', patch });
  }, []);

  const addSession = useCallback((session) => {
    dispatch({ type: 'ADD_SESSION', session });
  }, []);

  const resolvedTheme = useMemo(() => {
    if (state.settings.theme === 'system') {
      return systemTheme;
    }
    return state.settings.theme === 'light' ? 'light' : 'dark';
  }, [state.settings.theme, systemTheme]);

  const value = useMemo(
    () => ({
      ...state,
      resolvedTheme,
      navigate,
      updateSettings,
      addSession,
    }),
    [state, resolvedTheme, navigate, updateSettings, addSession],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
