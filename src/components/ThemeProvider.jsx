"use client";
import { useEffect } from 'react';

export default function ThemeProvider({ children }) {
  useEffect(() => {
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    function setTheme(isDark) {
      if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        const tg = document.getElementById('theme-toggle');
        if(tg) tg.innerText = '🌙';
      } else {
        document.documentElement.removeAttribute('data-theme');
        const tg = document.getElementById('theme-toggle');
        if(tg) tg.innerText = '🔆';
      }
    }
    setTheme(prefersDarkScheme.matches);
    const listener = (e) => setTheme(e.matches);
    prefersDarkScheme.addEventListener('change', listener);
    return () => prefersDarkScheme.removeEventListener('change', listener);
  }, []);

  return <>{children}</>;
}
