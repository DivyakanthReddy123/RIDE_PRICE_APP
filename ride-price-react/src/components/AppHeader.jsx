import ThemeToggle from './ThemeToggle';
import { RouteIcon } from './icons';

function AppHeader({ theme, onToggleTheme }) {
    return (
        <header className="mx-auto flex max-w-[1104px] items-center justify-between gap-3 px-5 pt-5">
            <div className="glass inline-flex h-[52px] min-w-0 items-center gap-2.5 rounded-full pr-5 pl-2">
                <span className="brand-mark">
                    <RouteIcon size={18} />
                </span>
                <h1 className="truncate text-name font-semibold tracking-[-0.01em]">
                    Ride Price Calculator
                </h1>
            </div>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </header>
    );
}

export default AppHeader;
