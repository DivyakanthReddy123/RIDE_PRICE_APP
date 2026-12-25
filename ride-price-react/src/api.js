export const HOME_ADDRESS = "YOUR_HOME_ADDRESS";

/**
 * Turns a free-text ride request into { start, end, time }, each a string or
 * null. The app's own server function (api/parse-ride.js) calls Gemini, so the
 * Gemini API key never reaches the browser.
 *
 * @param {string} text The ride request, e.g. "North Campus to the airport at 10 am".
 */
export async function getRideDetailsFromAI(text) {
    const response = await fetch("/api/parse-ride", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
    });

    let body = null;
    try {
        body = await response.json();
    } catch {
        // Not JSON, e.g. a hosting error page.
    }

    if (!response.ok) {
        throw new Error(body?.error || `Ride request parsing failed (Status: ${response.status})`);
    }
    if (!body) {
        throw new Error("Received invalid response from AI.");
    }
    return body;
}
