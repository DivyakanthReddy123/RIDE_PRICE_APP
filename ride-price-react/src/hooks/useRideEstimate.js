import { useState } from 'react';
import { getRideDetailsFromAI, HOME_ADDRESS } from '../api';

// Small helper to sanitize addresses
function cleanAddress(addr) {
    if (!addr) return '';
    return addr
        .replace(/\s+/g, ' ')
        .replace(/,\s*,/g, ',')
        .trim();
}

// Miles from home to the pickup, and from the drop-off back home.
async function getHomeLegs(startPoint, endPoint) {
    const { maps } = window.google;
    const { rows } = await new Promise((resolve, reject) => {
        new maps.DistanceMatrixService().getDistanceMatrix(
            {
                origins: [HOME_ADDRESS, endPoint],
                destinations: [startPoint, HOME_ADDRESS],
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

/**
 * Owns the ride form state and turns it into a price estimate.
 *
 * The ride request (or a typed start/destination) is normalized with Gemini
 * through the app's server function. Addresses picked from Google's
 * suggestions skip that step. The ride is then priced either from the manual
 * distance or from Google Maps directions, including the home legs used for
 * "My Gas Cost".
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
            const homeLegsLookup = getHomeLegs(startPointText, endPointText).catch((err) => {
                console.warn("MyGasCost calculation failed:", err);
                return null;
            });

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

            // --- Old gas cost → always double distance ---
            const totalGasCost =
                distanceInMiles * 2 * (parseFloat(inputs.gasPrice) / parseFloat(inputs.mileage));

            // --- New My Gas Cost (Home legs included) ---
            let myGasCost = null;
            let totalMilesWithHome = 0;

            const homeLegs = await homeLegsLookup;
            if (homeLegs) {
                totalMilesWithHome = homeLegs.homeToStart + distanceInMiles + homeLegs.endToHome;
                if (inputs.roundTripCheck) totalMilesWithHome *= 2;

                myGasCost =
                    totalMilesWithHome *
                    (parseFloat(inputs.gasPrice) / parseFloat(inputs.mileage));
            }

            const baseFare = 3.00;
            const airportSurcharge = endPointText.toLowerCase().includes('airport') ? 5.00 : 0;

            const prices = [
                { name: 'Budget', price: baseFare + 1.5 * tripDistance + airportSurcharge, color: 'green' },
                { name: 'Standard', price: baseFare + 1.65 * tripDistance + airportSurcharge, color: 'blue' },
                { name: 'Premium', price: baseFare + 2.0 * tripDistance + airportSurcharge, color: 'purple' },
            ];

            const rideDetails = {
                startPointText,
                endPointText,
                time: aiResponse.time || 'ASAP',
                displayDistance: tripDistance,
                displayTime,
                isRoundTrip: inputs.roundTripCheck,
                totalGasCost, // old doubled cost
                myGasCost, // new cost with home legs
                totalMilesWithHome,
                // The miles of one drive, part by part (a round trip makes it
                // twice), or null when the home legs lookup failed.
                driveLegs: homeLegs && {
                    homeToPickup: homeLegs.homeToStart,
                    ride: distanceInMiles,
                    dropoffToHome: homeLegs.endToHome,
                },
            };
             
            console.log(tripDistance)

            setResults({ rideDetails, prices, directionsResult });
        } catch (err) {
            setError(err.message || "An unexpected error occurred.");
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return { inputs, setInputs, results, isLoading, error, calculateEstimate };
}
