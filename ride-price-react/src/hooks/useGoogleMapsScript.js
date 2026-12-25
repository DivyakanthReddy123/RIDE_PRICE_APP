import { useEffect, useState } from 'react';

const SCRIPT_ID = 'google-maps-script';

/**
 * Loads the Google Maps JavaScript API, with the Places library used for
 * address suggestions, and reports when it is ready.
 *
 * @param {string} apiKey Google Maps JavaScript API key.
 * @returns {boolean} `true` once `window.google.maps` can be used.
 */
export function useGoogleMapsScript(apiKey) {
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        if (window.google?.maps) {
            setIsLoaded(true);
            return;
        }

        // Reuse a tag that is already on the page (e.g. injected by the first
        // run of this effect under React StrictMode) so the API loads only once.
        let script = document.getElementById(SCRIPT_ID);
        if (!script) {
            script = document.createElement('script');
            script.id = SCRIPT_ID;
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
            script.async = true;
            script.defer = true;
            document.head.appendChild(script);
        }

        const handleLoad = () => setIsLoaded(true);
        script.addEventListener('load', handleLoad);
        return () => script.removeEventListener('load', handleLoad);
    }, [apiKey]);

    return isLoaded;
}
