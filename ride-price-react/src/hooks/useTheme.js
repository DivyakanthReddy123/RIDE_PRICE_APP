import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';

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
    // Some controls animate their own colors, which would lag behind the page.
    root.classList.add('theme-changing');
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
    void root.offsetHeight; // Applies the new colors before those animations return.
    root.classList.remove('theme-changing');
}

/**
 * Runs a theme update as one fade of the whole page, so the background, cards
 * and text change together. The timing is under "Theme switch" in index.css.
 * Without browser support, or with reduced motion, the theme changes at once.
 */
function fadePage(update) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || prefersReducedMotion) {
        update();
        return;
    }
    const transition = document.startViewTransition(() => flushSync(update));
    // Switching again mid-fade cuts this fade short, which rejects "ready".
    transition.ready.catch(() => {});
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

    // A layout effect, so the page has its new colors when the fade captures it.
    useLayoutEffect(() => {
        applyTheme(theme);
    }, [theme]);

    // Keep following the system setting while the user hasn't chosen.
    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = (event) => {
            if (!readSavedTheme()) fadePage(() => setTheme(event.matches ? 'dark' : 'light'));
        };
        media.addEventListener('change', handleChange);
        return () => media.removeEventListener('change', handleChange);
    }, []);

    const toggleTheme = useCallback(() => {
        fadePage(() => {
            // Read from the page: a quick second click can come before a render.
            const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
            try {
                localStorage.setItem(STORAGE_KEY, next);
            } catch {
                // The choice just won't persist across visits.
            }
            setTheme(next);
        });
    }, []);

    return { theme, toggleTheme };
}
