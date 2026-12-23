import ThemeToggle from './ThemeToggle';
import { RouteIcon } from './icons';

function AppHeader({ theme, onToggleTheme }) {
    return (
        <header className="mx-auto flex max-w-[1104px] items-center justify-between gap-3 px-5 pt-5">
            <div className="glass inline-flex h-[60px] min-w-0 items-center gap-3 rounded-full pr-[22px] pl-2.5">
                <span className="brand-mark">
                    <RouteIcon />
                </span>
                <h1 className="truncate text-[17px] leading-[22px] font-semibold tracking-[-0.01em]">
                    Ride Price Calculator
                </h1>
            </div>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </header>
    );
}

export default AppHeader;
