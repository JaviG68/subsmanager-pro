import { useState, useEffect, useCallback } from 'react';

const THEME_KEY = 'subsmanager_theme';

export const useTheme = () => {
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored) return stored === 'dark';
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  const setLight = useCallback(() => {
    setIsDark(false);
  }, []);

  const setDark = useCallback(() => {
    setIsDark(true);
  }, []);

  return {
    isDark,
    toggleTheme,
    setLight,
    setDark,
  };
};

export default useTheme;
