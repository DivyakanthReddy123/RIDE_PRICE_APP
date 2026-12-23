import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'theme';
const THEME_COLORS = { light: '#F5F7FA', dark: '#06080C' };

function readSavedTheme() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === 'light' || saved === 'dark' ? saved : null;
    } catch {
        return null; // Storage can be blocked (private mode, strict settings).
    }
}

function applyTheme(theme) {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
}

/**
 * Light/dark theme for the app.
 *
 * Follows the system setting until the user picks a theme, then remembers
 * that choice. The inline script in index.html applies the same theme before
 * the first paint, so this hook starts from whatever is already on <html>.
 *
 * @returns {{ theme: 'light' | 'dark', toggleTheme: () => void }}
 */
export function useTheme() {
    const [theme, setTheme] = useState(() =>
        document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );

    useEffect(() => {
        applyTheme(theme);
    }, [theme]);

    // Keep following the system setting while the user hasn't chosen.
    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = (event) => {
            if (!readSavedTheme()) setTheme(event.matches ? 'dark' : 'light');
        };
        media.addEventListener('change', handleChange);
        return () => media.removeEventListener('change', handleChange);
    }, []);

    const toggleTheme = useCallback(() => {
        const next = theme === 'dark' ? 'light' : 'dark';
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            // The choice just won't persist across visits.
        }
        setTheme(next);
    }, [theme]);

    return { theme, toggleTheme };
}
