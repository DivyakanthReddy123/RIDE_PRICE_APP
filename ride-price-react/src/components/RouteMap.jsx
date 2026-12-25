import { useEffect, useRef } from 'react';

const BUFFALO_NY = { lat: 42.98, lng: -78.78 };
const ROUTE_COLOR = { light: '#0062E6', dark: '#60A5FA' };
const SWAP_FADE = { duration: 300, easing: 'ease-in-out', fill: 'forwards' };
const MAX_SWAP_WAIT_MS = 3000;

/**
 * The driving route under the form and the quote, in a glass frame.
 *
 * The map follows the app theme. Google Maps only takes a colour scheme when a
 * map is created, so a theme change creates a new map underneath the old one
 * and fades the old one out once the new one has drawn.
 */
function RouteMap({ directions, theme, className = '' }) {
    const frameRef = useRef(null);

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
            mapTypeControl: false,
            streetViewControl: false,
            ...(maps.ColorScheme && {
                colorScheme: isDark ? maps.ColorScheme.DARK : maps.ColorScheme.LIGHT,
            }),
        });

        new maps.DirectionsRenderer({
            map,
            directions,
            polylineOptions: {
                strokeColor: ROUTE_COLOR[isDark ? 'dark' : 'light'],
                strokeOpacity: 0.9,
                strokeWeight: 5,
            },
        });

        const removeOldLayers = () => {
            for (const oldLayer of oldLayers.splice(0)) {
                oldLayer.animate({ opacity: 0 }, SWAP_FADE).finished.then(() => oldLayer.remove());
            }
        };
        const listener = maps.event.addListenerOnce(map, 'tilesloaded', removeOldLayers);
        const timer = setTimeout(removeOldLayers, MAX_SWAP_WAIT_MS); // If the tiles never load.

        return () => {
            listener.remove();
            clearTimeout(timer);
        };
    }, [directions, theme]);

    return (
        <figure className={`glass @container m-0 rounded-[30px] p-2 ${className}`}>
            <div
                ref={frameRef}
                className="relative h-[clamp(220px,28.6cqw,320px)] overflow-hidden rounded-[22px] bg-[var(--field-bg)]"
            />
            <figcaption className="sr-only">Driving route from the pickup to the drop-off</figcaption>
        </figure>
    );
}

export default RouteMap;
