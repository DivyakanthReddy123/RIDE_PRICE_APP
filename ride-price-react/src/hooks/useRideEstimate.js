import { useRef, useState } from 'react';
import { getRideDetailsFromAI } from '../api';
import { useHome } from './useHome';

// Small helper to sanitize addresses
function cleanAddress(addr) {
    if (!addr) return '';
    return addr
        .replace(/\s+/g, ' ')
        .replace(/,\s*,/g, ',')
        .trim();
}

// Miles from home to the pickup, and from the drop-off back home.
async function getHomeLegs(home, startPoint, endPoint) {
    const { maps } = window.google;
    const { rows } = await new Promise((resolve, reject) => {
        new maps.DistanceMatrixService().getDistanceMatrix(
            {
                origins: [home, endPoint],
                destinations: [startPoint, home],
                travelMode: maps.TravelMode.DRIVING,
            },
            (result, status) => {
                if (status === 'OK') resolve(result);
                else reject(new Error(`DistanceMatrix failed: ${status}`));
            }
        );
    });

    const metersToMiles = (m) => m / 1609.34;
    return {
        homeToStart: metersToMiles(rows[0].elements[0].distance.value),
        endToHome: metersToMiles(rows[1].elements[1].distance.value),
    };
}

// The same, or null when no home is set or Google Maps can't find the way.
async function findHomeLegs(home, startPoint, endPoint) {
    if (!home) return null;
    try {
        return await getHomeLegs(home, startPoint, endPoint);
    } catch (err) {
        console.warn("MyGasCost calculation failed:", err);
        return null;
    }
}

// My gas cost: the whole drive from home, through the ride and back home. The
// values are null without the home legs.
function getDriveFromHome(homeLegs, { rideMiles, isRoundTrip, gasCostPerMile }) {
    if (!homeLegs) return { driveLegs: null, totalMilesWithHome: null, myGasCost: null };

    const driveMiles = homeLegs.homeToStart + rideMiles + homeLegs.endToHome;
    const totalMilesWithHome = isRoundTrip ? driveMiles * 2 : driveMiles;
    return {
        // The miles of one drive, part by part (a round trip makes it twice).
        driveLegs: {
            homeToPickup: homeLegs.homeToStart,
            ride: rideMiles,
            dropoffToHome: homeLegs.endToHome,
        },
        totalMilesWithHome,
        myGasCost: totalMilesWithHome * gasCostPerMile,
    };
}

/**
 * Owns the ride form state and turns it into a price estimate.
 *
 * The ride request (or a typed start/destination) is normalized with Gemini
 * through the app's server function. Addresses picked from Google's
 * suggestions skip that step. The ride is then priced either from the manual
 * distance or from Google Maps directions, including the drive from home and
 * back used for "My Gas Cost". It owns the home address for that, too.
 *
 * @param {object} options
 * @param {boolean} options.isMapsScriptLoaded Whether the Google Maps API is ready.
 */
export function useRideEstimate({ isMapsScriptLoaded }) {
    const [inputs, setInputs] = useState({
        rideText: '',
        startPointInput: '',
        destinationInput: '',
        pickedAddresses: [],  // chosen from Google's suggestions, so already complete
        manualDistance: '',   // NEW
        gasPrice: '3.50',
        mileage: '20',
        roundTripCheck: false,
    });
    const [results, setResults] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [home, saveHome] = useHome();
    // Counts the lookups of the drive from home, so an older one can't overwrite a newer one.
    const homeLookupRef = useRef(0);

    const calculateEstimate = async () => {
        if (
            !inputs.rideText &&
            !inputs.startPointInput &&
            !inputs.destinationInput &&
            !inputs.manualDistance
        ) {
            setError("Please enter a ride request, manual points, or manual distance.");
            return;
        }
        if (!isMapsScriptLoaded && !inputs.manualDistance) {
            setError("Google Maps is still loading. Please wait a moment and try again.");
            return;
        }

        setIsLoading(true);
        setError('');
        setResults(null);
        homeLookupRef.current += 1;

        try {
            // --------------------
            // Step 1: Expand with AI
            // --------------------
            let aiResponse = { start: null, end: null, time: null };

            // Only typed places, such as "airport", need the AI.
            const isTyped = (address) => address && !inputs.pickedAddresses.includes(address);

            if (inputs.rideText) {
                aiResponse = await getRideDetailsFromAI(inputs.rideText);
                console.log("Raw response from LLM (rideText):", aiResponse);
            } else if (isTyped(inputs.startPointInput) || isTyped(inputs.destinationInput)) {
                const fakeSentence = `Need a ride from ${inputs.startPointInput || "somewhere"} to ${inputs.destinationInput || "somewhere"}`;
                aiResponse = await getRideDetailsFromAI(fakeSentence);
                console.log("Raw response from LLM (manual inputs):", aiResponse);
            }

            // Prefer AI-expanded addresses over manual raw input
            const startPointText = cleanAddress(aiResponse.start) || cleanAddress(inputs.startPointInput);
            const endPointText = cleanAddress(aiResponse.end) || cleanAddress(inputs.destinationInput);

            // -----------------------
            // CASE 1: Manual Distance
            // -----------------------
            if (inputs.manualDistance) {
                const manualMiles = parseFloat(inputs.manualDistance);
                const tripDistance = inputs.roundTripCheck ? manualMiles * 2 : manualMiles;

                // old gas cost → always doubled distance
                const totalGasCost =
                    manualMiles * 2 * (parseFloat(inputs.gasPrice) / parseFloat(inputs.mileage));
                const myGasCost = totalGasCost;

                const baseFare = 3.00;
                const airportSurcharge = endPointText.toLowerCase().includes('airport') ? 5.00 : 0;

                const prices = [
                    { name: 'Budget', price: baseFare + 1.5 * tripDistance + airportSurcharge, color: 'green' },
                    { name: 'Standard', price: baseFare + 1.65 * tripDistance + airportSurcharge, color: 'blue' },
                    { name: 'Premium', price: baseFare + 2.0 * tripDistance + airportSurcharge, color: 'purple' },
                ];

                const rideDetails = {
                    startPointText: startPointText || "Manual Start",
                    endPointText: endPointText || "Manual End",
                    time: aiResponse.time || 'ASAP',
                    displayDistance: tripDistance,
                    displayTime: "Manual Entry",
                    isRoundTrip: inputs.roundTripCheck,
                    totalGasCost,
                    myGasCost,
                    totalMilesWithHome: null, // hide this for manual entry
                };

                setResults({ rideDetails, prices, directionsResult: null });
                return; // ✅ exit early, skip Google Maps
            }

            // -----------------------
            // CASE 2: Google Distance
            // -----------------------
            if (!startPointText || !endPointText) {
                throw new Error("Could not determine a valid start and end point.");
            }

            // The home legs don't depend on the route, so look both up at once.
            const homeLegsLookup = findHomeLegs(home, startPointText, endPointText);

            const geocoder = new window.google.maps.Geocoder();
            const directionsService = new window.google.maps.DirectionsService();

            const geocodePromise = (address) =>
                new Promise((resolve, reject) => {
                    geocoder.geocode({ address }, (results, status) => {
                        if (status === 'OK') resolve(results[0].geometry.location);
                        else reject(new Error(`Geocode failed: ${status}`));
                    });
                });

            const [startCoords, endCoords] = await Promise.all([
                geocodePromise(startPointText),
                geocodePromise(endPointText),
            ]);

            const directionsResult = await new Promise((resolve, reject) => {
                directionsService.route(
                    { origin: startCoords, destination: endCoords, travelMode: 'DRIVING' },
                    (result, status) => {
                        if (status === 'OK') resolve(result);
                        else reject(new Error(`Directions request failed: ${status}`));
                    }
                );
            });

            const leg = directionsResult.routes[0].legs[0];
            const distanceInMiles = leg.distance.value * 0.000621371;
            const durationInMinutes = Math.round(leg.duration.value / 60);

            const tripDistance = inputs.roundTripCheck ? distanceInMiles * 2 : distanceInMiles;
            const displayTime = inputs.roundTripCheck ? durationInMinutes * 2 : durationInMinutes;

            const gasCostPerMile = parseFloat(inputs.gasPrice) / parseFloat(inputs.mileage);
            const homeLegs = await homeLegsLookup;

            const baseFare = 3.00;
            const airportSurcharge = endPointText.toLowerCase().includes('airport') ? 5.00 : 0;

            const prices = [
                { name: 'Budget', price: baseFare + 1.5 * tripDistance + airportSurcharge, color: 'green' },
                { name: 'Standard', price: baseFare + 1.65 * tripDistance + airportSurcharge, color: 'blue' },
                { name: 'Premium', price: baseFare + 2.0 * tripDistance + airportSurcharge, color: 'purple' },
            ];

            const ride = {
                startPointText,
                endPointText,
                time: aiResponse.time || 'ASAP',
                displayDistance: tripDistance,
                displayTime,
                isRoundTrip: inputs.roundTripCheck,
                rideMiles: distanceInMiles,
                gasCostPerMile,
                totalGasCost: distanceInMiles * 2 * gasCostPerMile, // old gas cost → always double distance
            };
            const rideDetails = { ...ride, ...getDriveFromHome(homeLegs, ride) }; // adds My Gas Cost
             
            console.log(tripDistance)

            setResults({ rideDetails, prices, directionsResult });
        } catch (err) {
            setError(err.message || "An unexpected error occurred.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // Saves a new home address. A quote on screen gets the new drive around the
    // ride, and the rest of it stays. A manual distance doesn't use the home.
    const changeHome = async (address) => {
        saveHome(address);
        if (!results?.directionsResult) return;

        homeLookupRef.current += 1;
        const lookup = homeLookupRef.current;
        const { startPointText, endPointText } = results.rideDetails;
        const homeLegs = await findHomeLegs(address, startPointText, endPointText);
        if (lookup !== homeLookupRef.current) return;

        setResults((prev) => ({
            ...prev,
            rideDetails: { ...prev.rideDetails, ...getDriveFromHome(homeLegs, prev.rideDetails) },
        }));
    };

    return { inputs, setInputs, results, isLoading, error, calculateEstimate, home, changeHome };
}
