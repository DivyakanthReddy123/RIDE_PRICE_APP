import { useEffect, useRef } from 'react';

const BUFFALO_NY = { lat: 42.98, lng: -78.78 };
const ROUTE_COLOR = { light: '#0062E6', dark: '#60A5FA' };

/**
 * The driving route under the form and the quote, in a glass frame.
 * The map follows the app theme; Google Maps only takes a colour scheme when
 * a map is created, so a theme change creates a new map.
 */
function RouteMap({ directions, theme, className = '' }) {
    const mapRef = useRef(null);

    useEffect(() => {
        const maps = window.google?.maps;
        if (!maps || !mapRef.current || !directions) return undefined;

        const isDark = theme === 'dark';
        const map = new maps.Map(mapRef.current, {
            center: BUFFALO_NY,
            zoom: 10,
            mapTypeControl: false,
            streetViewControl: false,
            ...(maps.ColorScheme && {
                colorScheme: isDark ? maps.ColorScheme.DARK : maps.ColorScheme.LIGHT,
            }),
        });

        const renderer = new maps.DirectionsRenderer({
            map,
            directions,
            polylineOptions: {
                strokeColor: ROUTE_COLOR[isDark ? 'dark' : 'light'],
                strokeOpacity: 0.9,
                strokeWeight: 5,
            },
        });

        return () => renderer.setMap(null);
    }, [directions, theme]);

    return (
        <figure className={`glass @container m-0 rounded-[30px] p-2 ${className}`}>
            {/* A new element per theme so the new map does not reuse the old one's DOM. */}
            <div
                key={theme}
                ref={mapRef}
                className="h-[clamp(220px,28.6cqw,320px)] overflow-hidden rounded-[22px] bg-[var(--field-bg)]"
            />
            <figcaption className="sr-only">Driving route from the pickup to the drop-off</figcaption>
        </figure>
    );
}

export default RouteMap;
