import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

const THEMES = [
  { id: 'emerald', label: 'Emerald & Sky', primary: '#10B981', secondary: '#0EA5E9' },
  { id: 'violet', label: 'Violet & Cyan', primary: '#8B5CF6', secondary: '#06B6D4' },
  { id: 'sunset', label: 'Amber & Rose', primary: '#F59E0B', secondary: '#EC4899' },
];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('careerpath_theme') || 'emerald');
  const [cleanFont, setCleanFont] = useState(() => localStorage.getItem('careerpath_clean_font') === 'true');
  const [animationsEnabled, setAnimationsEnabled] = useState(
    () => localStorage.getItem('careerpath_animations') !== 'false'
  );

  useEffect(() => {
    if (theme === 'emerald') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', theme);
    }
    localStorage.setItem('careerpath_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (cleanFont) document.body.classList.add('font-clean');
    else document.body.classList.remove('font-clean');
    localStorage.setItem('careerpath_clean_font', String(cleanFont));
  }, [cleanFont]);

  useEffect(() => {
    localStorage.setItem('careerpath_animations', String(animationsEnabled));
  }, [animationsEnabled]);

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    setTheme(next.id);
    return next;
  };

  const currentTheme = THEMES.find((t) => t.id === theme) || THEMES[0];

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        cycleTheme,
        currentTheme,
        themes: THEMES,
        cleanFont,
        setCleanFont,
        animationsEnabled,
        setAnimationsEnabled,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
