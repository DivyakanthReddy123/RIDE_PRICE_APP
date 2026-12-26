import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../utils/motion';
import { createRouteDrawing } from '../utils/routeDrawing';

const BUFFALO_NY = { lat: 42.98, lng: -78.78 };
const SWAP_FADE = { duration: 300, easing: 'ease-in-out', fill: 'forwards' };
const MAX_TILE_WAIT_MS = 3000;
const SEEN_SHARE = 0.5; // How much of the map must be on screen before the route draws.

// Google needs plain color values, so read the theme's from the page.
function readRouteColors(element) {
    const styles = getComputedStyle(element);
    const color = (name) => styles.getPropertyValue(name).trim();
    return {
        line: color('--route-line'),
        start: color('--pin-start'),
        end: color('--pin-end'),
        surface: color('--page'),
    };
}

/**
 * The driving route under the form and the quote, in a glass frame. It draws
 * itself from the pickup to the drop-off the first time it is on screen. The
 * price comes before the route, so the frame shimmers until `directions` is set.
 *
 * The map follows the app theme. Google Maps only takes a colour scheme when a
 * map is created, so a theme change creates a new map underneath the old one
 * and fades the old one out once the new one has drawn.
 */
function RouteMap({ directions, theme, className = '' }) {
    const frameRef = useRef(null);
    const drawnRef = useRef(null); // The directions that were drawn already.

    useEffect(() => {
        const maps = window.google?.maps;
        const frame = frameRef.current;
        if (!maps || !frame || !directions) return undefined;

        // Google styles the map element itself, so a wrapper does the stacking.
        const oldLayers = [...frame.children];
        const layer = document.createElement('div');
        layer.className = 'absolute inset-0 isolate';
        const mapElement = document.createElement('div');
        mapElement.className = 'size-full';
        layer.append(mapElement);
        frame.prepend(layer);

        const isDark = theme === 'dark';
        const map = new maps.Map(mapElement, {
            center: BUFFALO_NY,
            zoom: 10,
            backgroundColor: 'transparent', // Shows the frame's tint until the map has loaded.
            mapTypeControl: false,
            streetViewControl: false,
            ...(maps.ColorScheme && {
                colorScheme: isDark ? maps.ColorScheme.DARK : maps.ColorScheme.LIGHT,
            }),
        });

        // Google fits the map to the route and shows its notices. The route is
        // drawn here instead, because Google's own can't be animated.
        new maps.DirectionsRenderer({ map, directions, suppressPolylines: true, suppressMarkers: true });
        const drawing = createRouteDrawing(map, directions.routes[0], readRouteColors(frame));

        const isDrawn = () => drawnRef.current === directions;
        let isMapReady = false;
        let isOnScreen = false;
        const drawWhenSeen = () => {
            if (!isMapReady || !isOnScreen || isDrawn()) return;
            drawnRef.current = directions;
            drawing.draw();
        };

        // A theme change only repaints the route; it does not play it again.
        if (isDrawn() || prefersReducedMotion()) {
            drawnRef.current = directions;
            drawing.finish();
        }

        const observer = new IntersectionObserver(
            (entries) => {
                isOnScreen = entries.at(-1).intersectionRatio >= SEEN_SHARE;
                drawWhenSeen();
            },
            { threshold: SEEN_SHARE }
        );
        observer.observe(frame);

        const handleMapReady = () => {
            isMapReady = true;
            for (const oldLayer of oldLayers.splice(0)) {
                oldLayer.animate({ opacity: 0 }, SWAP_FADE).finished.then(() => oldLayer.remove());
            }
            drawWhenSeen();
        };
        const listener = maps.event.addListenerOnce(map, 'tilesloaded', handleMapReady);
        const timer = setTimeout(handleMapReady, MAX_TILE_WAIT_MS); // If the tiles never load.

        return () => {
            observer.disconnect();
            listener.remove();
            clearTimeout(timer);
            if (isDrawn()) drawing.finish(); // Stops the line mid-way and completes it.
        };
    }, [directions, theme]);

    return (
        <figure aria-busy={!directions} className={`glass @container m-0 rounded-[28px] p-2 ${className}`}>
            <div
                ref={frameRef}
                className={`relative h-[clamp(220px,28.6cqw,320px)] overflow-hidden rounded-[20px] bg-[image:var(--input-bg)] ${directions ? '' : 'shimmer'}`}
            />
            <figcaption className="sr-only">Driving route from the pickup to the drop-off</figcaption>
        </figure>
    );
}

export default RouteMap;
