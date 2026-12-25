import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '../utils/motion';

/**
 * Lights up a button while a mouse is on it, the keyboard is on it or a finger
 * presses it. A halo levels out behind the button as it blooms, and one wide
 * band of light crosses it. The looks are under "Shine" in index.css.
 *
 * Everything except the band follows one number, --lit (0 to 1), so a hover can
 * turn around at any moment without a jump.
 *
 * @param {boolean} isBusy Whether the button is disabled while it works.
 * @returns {React.RefObject<HTMLDivElement>} Goes on the button's wrapper.
 */
export function useShine(isBusy) {
    const rootRef = useRef(null);
    const releaseRef = useRef(null);

    useEffect(() => {
        const root = rootRef.current;
        const button = root.querySelector('button');
        let isHeld = false;

        const setLit = (lit, duration) =>
            gsap.to(root, {
                '--lit': lit,
                duration: prefersReducedMotion() ? 0 : duration,
                ease: 'power2.out',
                overwrite: true,
            });
        const dim = () => setLit(0, 0.25);

        // Starts and ends outside the button, so it can start over unseen.
        const band = gsap.fromTo(
            root.querySelector('.shine-band'),
            { xPercent: -110, rotation: -16 },
            {
                xPercent: 210,
                rotation: 0,
                duration: 0.8,
                ease: 'sine.out',
                paused: true,
                onComplete: () => !isHeld && dim(),
            }
        );
        // Not isActive(): that is still false in the instant after a restart.
        const isCrossing = () => !band.paused() && band.progress() < 1;

        const hold = () => {
            if (isHeld || button.disabled) return;
            isHeld = true;
            setLit(1, 0.35);
            if (!isCrossing() && !prefersReducedMotion()) band.restart();
        };
        // A mouse that leaves dims the button at once. After a tap or a click the
        // band finishes its pass first, or a quick tap would show almost nothing.
        const release = (atOnce = false) => {
            isHeld = false;
            if (atOnce || !isCrossing()) dim();
        };
        releaseRef.current = release;

        const listeners = {
            pointerenter: hold,
            pointermove: hold,
            pointerleave: (event) => release(event.pointerType === 'mouse'),
            focusin: () => button.matches(':focus-visible') && hold(),
            focusout: () => release(),
        };
        for (const [type, listener] of Object.entries(listeners)) root.addEventListener(type, listener);

        return () => {
            for (const [type, listener] of Object.entries(listeners)) root.removeEventListener(type, listener);
            band.revert();
            gsap.killTweensOf(root);
        };
    }, []);

    useEffect(() => {
        if (isBusy) releaseRef.current();
    }, [isBusy]);

    return rootRef;
}
