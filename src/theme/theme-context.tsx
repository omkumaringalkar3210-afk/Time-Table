import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { AppTheme, DARK_THEME, LIGHT_THEME, ThemeMode } from '@/theme/glass-theme';
import { storageGet, storageSet } from '@/storage/preferences-storage';

const THEME_STORAGE_KEY = 'campus_timetable_theme_mode_v1';

interface ThemeContextValue {
  mode: ThemeMode;
  theme: AppTheme;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: 'dark',
  theme: DARK_THEME,
  isDark: true,
  toggleTheme: () => {},
  setThemeMode: () => {},
});

function applyWebThemeVariables(theme: AppTheme) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;

  document.documentElement.style.backgroundColor = theme.bgBase;
  document.body.style.backgroundColor = theme.bgBase;
  document.body.style.color = theme.textPrimary;

  const root = document.getElementById('root');
  if (root) {
    root.style.backgroundColor = theme.bgBase;
    root.style.backgroundImage = theme.bgWebGradient;
    root.style.backgroundAttachment = 'fixed';
  }

  let style = document.getElementById('campus-timetable-theme-vars') as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement('style');
    style.id = 'campus-timetable-theme-vars';
    document.head.appendChild(style);
  }

  style.textContent = `
    html, body, #root {
      background-color: ${theme.bgBase} !important;
      color: ${theme.textPrimary} !important;
    }
    #root {
      background-image: ${theme.bgWebGradient} !important;
      background-attachment: fixed !important;
    }
    input:focus, textarea:focus, select:focus {
      outline: none !important;
    }
    ::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }
    ::-webkit-scrollbar-track {
      background: ${theme.isDark ? 'rgba(6, 13, 22, 0.4)' : 'rgba(226, 232, 240, 0.45)'};
    }
    ::-webkit-scrollbar-thumb {
      background: ${theme.isDark ? 'rgba(44, 230, 250, 0.28)' : 'rgba(22, 168, 184, 0.35)'};
      border-radius: 999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: ${theme.isDark ? 'rgba(44, 230, 250, 0.5)' : 'rgba(22, 168, 184, 0.55)'};
    }
  `;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('dark');

  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await storageGet(THEME_STORAGE_KEY);
      if (!active) return;
      if (saved === 'light' || saved === 'dark') {
        setMode(saved);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const theme = mode === 'light' ? LIGHT_THEME : DARK_THEME;

  useEffect(() => {
    applyWebThemeVariables(theme);
  }, [theme]);

  const setThemeMode = useCallback((next: ThemeMode) => {
    setMode(next);
    storageSet(THEME_STORAGE_KEY, next);
  }, []);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      storageSet(THEME_STORAGE_KEY, next);
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        theme,
        isDark: mode === 'dark',
        toggleTheme,
        setThemeMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
