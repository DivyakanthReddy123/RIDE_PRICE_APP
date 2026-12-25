import { useEffect, useRef } from 'react';

const OPTIONS = {
    componentRestrictions: { country: 'us' }, // Restrict to US (can remove if not needed)
    fields: ['formatted_address', 'geometry', 'name'],
};

/**
 * Shows Google's address suggestions below a text field. The field has to stay
 * on the page (hidden is fine), because Google has no way to take them off it.
 *
 * @param {boolean} isMapsScriptLoaded Whether the Google Maps API is ready.
 * @param {(address: string) => void} onPick Called with the address of a picked suggestion.
 * @returns {React.RefObject<HTMLInputElement>} Goes on the text field.
 */
export function usePlaceSuggestions(isMapsScriptLoaded, onPick) {
    const inputRef = useRef(null);
    // One per field; the ref survives StrictMode's effect re-run.
    const autocompleteRef = useRef(null);
    const onPickRef = useRef(onPick);

    useEffect(() => {
        onPickRef.current = onPick;
    });

    useEffect(() => {
        const places = window.google?.maps?.places;
        if (!isMapsScriptLoaded || !places || autocompleteRef.current) return;

        const autocomplete = new places.Autocomplete(inputRef.current, OPTIONS);
        autocomplete.addListener('place_changed', () => {
            const { name, formatted_address: address } = autocomplete.getPlace() ?? {};
            if (!address) return;

            // Keep the place's name: the airport fee looks for "airport" in it.
            onPickRef.current(!name || address.includes(name) ? address : `${name}, ${address}`);
        });
        autocompleteRef.current = autocomplete;
    }, [isMapsScriptLoaded]);

    return inputRef;
}
