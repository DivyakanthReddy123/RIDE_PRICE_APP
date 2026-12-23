import { useEffect, useState } from 'react';

/**
 * Loads the Google Maps JavaScript API and reports when it is ready.
 *
 * @param {string} apiKey Google Maps JavaScript API key.
 * @returns {boolean} `true` once `window.google.maps` can be used.
 */
export function useGoogleMapsScript(apiKey) {
    const [isLoaded, setIsLoaded] = useState(false);

    // Load Google Maps script once
    useEffect(() => {
        if (!window.google) {
            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}`;
            script.async = true;
            script.defer = true;
            document.head.appendChild(script);
            script.onload = () => setIsLoaded(true);
        } else {
            setIsLoaded(true);
        }
    }, [apiKey]);

    return isLoaded;
}
