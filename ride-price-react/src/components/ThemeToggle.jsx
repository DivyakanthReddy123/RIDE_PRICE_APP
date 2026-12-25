import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../utils/motion';
import { MoonIcon } from './icons';

const MODES = {
    dark: { name: 'Night mode', action: 'Switch to light mode' },
    light: { name: 'Light mode', action: 'Switch to dark mode' },
};

/**
 * Switches between the light and the dark theme. The pill names the mode that
 * is on and stands out from the page: bright at night, deep by day.
 *
 * One timeline runs from night to day: the moon shrinks away, the label slides
 * over and the sun grows. Each click moves along it to the other end, so quick
 * clicks turn it around from wherever it is.
 */
function ThemeToggle({ theme, onToggle }) {
    const pillRef = useRef(null);
    const nightToDayRef = useRef(null);
    const { name, action } = MODES[theme];

    useLayoutEffect(() => {
        const context = gsap.context(() => {
            // The color changes in the middle, in step with the page's own fade both ways.
            const slide = { duration: 0.4, ease: 'power2.inOut' };
            nightToDayRef.current = gsap
                .timeline({ paused: true })
                .fromTo(
                    '.theme-moon',
                    { scale: 1, rotation: 0, transformOrigin: '18% 82%' },
                    { scale: 0, rotation: -35, duration: 0.26, ease: 'power2.in' },
                    0
                )
                .fromTo('.theme-day', { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power1.inOut' }, 0.08)
                .fromTo('.theme-label-night', { x: 0 }, { x: -26, ...slide }, 0.05)
                .fromTo('.theme-label-day', { x: 26 }, { x: 0, ...slide }, 0.05)
                .fromTo('.theme-label-night', { opacity: 1 }, { opacity: 0, duration: 0.16, ease: 'none' }, 0.14)
                .fromTo('.theme-label-day', { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'none' }, 0.2)
                .fromTo('.theme-sun', { scale: 0 }, { scale: 1, duration: 0.32, ease: 'back.out(1.8)' }, 0.18);
            // Start in the current theme, without playing.
            nightToDayRef.current.progress(pillRef.current.dataset.theme === 'light' ? 1 : 0);
        }, pillRef);
        return () => context.revert();
    }, []);

    // Quick at first and soft at the end, in both directions.
    useLayoutEffect(() => {
        const move = gsap.to(nightToDayRef.current, {
            progress: theme === 'light' ? 1 : 0,
            duration: prefersReducedMotion() ? 0 : 0.6,
            ease: 'power1.out',
        });
        return () => move.kill();
    }, [theme]);

    // While the page fades, the browser covers it with a picture that takes the
    // clicks. Count those on the pill, so a quick second click still works.
    useEffect(() => {
        const handleClick = ({ target, clientX, clientY }) => {
            if (target !== document.documentElement) return;
            const { left, right, top, bottom } = pillRef.current.getBoundingClientRect();
            if (clientX >= left && clientX <= right && clientY >= top && clientY <= bottom) onToggle();
        };
        document.addEventListener('click', handleClick);
        return () => document.removeEventListener('click', handleClick);
    }, [onToggle]);

    return (
        <button
            ref={pillRef}
            type="button"
            onClick={onToggle}
            data-theme={theme}
            aria-label={`${name}. ${action}`}
            title={action}
            className="theme-pill"
        >
            <span className="theme-day" />
            <MoonIcon className="theme-moon" fill="currentColor" strokeWidth={0} />
            <span aria-hidden="true" className="theme-label theme-label-night">
                {MODES.dark.name}
            </span>
            <span aria-hidden="true" className="theme-label theme-label-day">
                {MODES.light.name}
            </span>
            <span className="theme-sun" />
        </button>
    );
}

export default ThemeToggle;
