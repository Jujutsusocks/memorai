import { useEffect, useState } from 'react';
import { getUserPrefs, updateUserPrefs } from '@/lib/storage';

export type ThemeMode = 'light' | 'dark' | 'system';

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getEffectiveTheme(mode: ThemeMode): 'light' | 'dark' {
  return mode === 'system' ? getSystemTheme() : mode;
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [effectiveTheme, setEffectiveTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    getUserPrefs().then(prefs => {
      if (prefs) {
        setTheme(prefs.theme);
        setEffectiveTheme(getEffectiveTheme(prefs.theme));
      }
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (effectiveTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [effectiveTheme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (theme === 'system') {
        setEffectiveTheme(getSystemTheme());
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  const changeTheme = async (newTheme: ThemeMode) => {
    setTheme(newTheme);
    setEffectiveTheme(getEffectiveTheme(newTheme));
    await updateUserPrefs({ theme: newTheme });
  };

  return { theme, effectiveTheme, changeTheme };
}
