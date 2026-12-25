import { useState } from 'react';

const STORAGE_KEY = 'home';

function readHome() {
    try {
        return localStorage.getItem(STORAGE_KEY) ?? '';
    } catch {
        return '';
    }
}

/**
 * The driver's home address. It is kept in this browser only, so every device
 * has its own and none is in the code. Empty until it is set.
 *
 * @returns {[string, (address: string) => void]} The address and a way to save a new one.
 */
export function useHome() {
    const [home, setHome] = useState(readHome);

    const saveHome = (address) => {
        setHome(address);
        try {
            if (address) localStorage.setItem(STORAGE_KEY, address);
            else localStorage.removeItem(STORAGE_KEY);
        } catch {
            // Without storage the address lasts until the page is closed.
        }
    };

    return [home, saveHome];
}
