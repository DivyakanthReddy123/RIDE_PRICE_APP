import { MoonIcon, SunIcon } from './icons';

function ThemeToggle({ theme, onToggle }) {
    const isDark = theme === 'dark';
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={label}
            title={label}
            className="glass flex size-[60px] shrink-0 cursor-pointer items-center justify-center rounded-full text-ink transition-transform duration-150 active:scale-95"
        >
            {isDark ? <SunIcon size={22} className="theme-icon" /> : <MoonIcon size={22} className="theme-icon" />}
        </button>
    );
}

export default ThemeToggle;
