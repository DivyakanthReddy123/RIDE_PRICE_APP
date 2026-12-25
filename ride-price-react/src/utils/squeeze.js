import { prefersReducedMotion } from './motion';

const DURATION = 1000;
const STEPS = 40;

// How far the glass swings while it settles: above 0 it is wide and flat, below
// 0 it is narrow and tall. Each swing is smaller, and it starts and ends at 0.
const swing = (time) => Math.exp(-4.2 * time) * Math.sin(5 * Math.PI * time) * (1 - time);

const SCALES = Array.from({ length: STEPS + 1 }, (_, step) => {
    const amount = swing(step / STEPS);
    return [1 + 0.034 * amount, 1 - 0.105 * amount];
});
const GLASS = SCALES.map(([x, y]) => ({ transform: `scale(${x}, ${y})` }));
const LABEL = SCALES.map(([x, y]) => ({ transform: `scale(${1 / x}, ${1 / y})` }));

/**
 * Squeezes a glass button once, like a drop of water. Only the glass changes
 * shape: the label inside is scaled back, so the text keeps its size. It runs
 * to its end, and does nothing while it is running.
 *
 * @param {HTMLButtonElement} button The button, with its label as the first child.
 */
export function squeeze(button) {
    const isRunning = button.getAnimations().some(({ id }) => id === 'squeeze');
    if (isRunning || button.disabled || prefersReducedMotion()) return;

    button.animate(GLASS, { id: 'squeeze', duration: DURATION });
    button.firstElementChild.animate(LABEL, DURATION);
}
