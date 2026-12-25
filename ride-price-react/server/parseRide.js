// Parses a free-text ride request into { start, end, time } with Gemini.
// Runs only on the server (the Vercel function in api/parse-ride.js, or the
// Vite dev and preview servers locally), so the API key never reaches the
// browser.

// Google shuts old models down; check
// https://ai.google.dev/gemini-api/docs/deprecations when requests fail.
const GEMINI_MODEL = "gemini-3.6-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// Ride requests are a sentence or two. The cap limits what misuse of this
// public endpoint can cost.
const MAX_TEXT_LENGTH = 1000;

const SYSTEM_PROMPT = `  "instructions": [
        "You are an intelligent assistant for a ride-sharing app. Your task is to parse a user's ride request and return structured data as a JSON object.",
        "Follow these steps:",
        "1. Extract the starting point, final destination, and time of the ride from the user's message.",
        "2. Normalize location names using the following process : ",
            a. First, try to match common or short names to their official addresses using the exact mapping list below.
            b. If a location from the user's message is NOT in the mapping list, use your general knowledge to find its full address.
            c. CRITICAL: If the determined address is for a large area (like a national park or a mountain range), you MUST find a specific, drivable point within it, such as a main visitor center, a primary entrance, or a specific street address. For example, for "Olympic National Park", a valid address would be "Olympic National Park Visitor Center, 3002 Mount Angeles Rd, Port Angeles, WA 98362".
        " Use these mappings:",
        " - 'airport': Buffalo Niagara International Airport, 4200 Genesee St, Cheektowaga, NY 14225",
        " - 'amherst': 1525 Amherst Manor Blvd, 111, Amherst, NY 14221",
        " - 'amherst manor': 1525 Amherst Manor Blvd, 111, Amherst, NY 14221",
        " - 'amherst manor right': 1525 Amherst Manor Blvd, 111, Amherst, NY 14221",
        " - 'amherst manor dr': 1525 Amherst Manor Blvd, 111, Amherst, NY 14221",
        " - 'amherst manor -': 1525 Amherst Manor Blvd, 111, Amherst, NY 14221",
        " - 'triads': Triad Apartments, 1400 Millersport Hwy, Williamsville, NY 14221",
        " - 'niagara falls blvd': Niagara Falls Blvd, Buffalo, NY 14214",
        " - 'niagara blvd': Niagara Falls Blvd, Buffalo, NY 14214",
        " - 'niagara': Niagara Falls State Park , 332 Prospect St, Niagara Falls, NY 14303",
        " - 'niagara falls': Niagara Falls State Park , 332 Prospect St, Niagara Falls, NY 14303",
        " - 'niagara outlet': Fashion Outlets of Niagara Falls USA , 1900 Military Rd, Niagara Falls, NY 14304",
        " - '35 callodine': Callodine Ave, Amherst, NY 14226",
        " - '83 w winspear ave, buffalo 14214': 83 W Winspear Ave, Buffalo, NY 14214",
        " - '156 winspear ave': Winspear Ave, Buffalo, NY 14215",
        " - '305 winspear ave': Winspear Ave, Buffalo, NY 14215",
        " - 'winspear ave': Winspear Ave, Buffalo, NY 14215",
        " - 'walden': Walden Galleria, 1 Walden Galleria, Buffalo, NY 14225",
        " - 'walmart': Walmart Supercenter, 3290 Sheridan Dr, Amherst, NY 14226",
        " - 'ellicot college': Ellicott Complex - University at Buffalo, 125-175 Lee Rd, Buffalo, NY 14261",
        " - 'ellicott complex': Ellicott Complex - University at Buffalo, 125-175 Lee Rd, Buffalo, NY 14261",
        " - 'ellicot': Ellicott Complex - University at Buffalo, 125-175 Lee Rd, Buffalo, NY 14261",
        " - 'south': University at Buffalo (South Campus)",
        " - 'south campus': University at Buffalo (South Campus)",
        " - 'north campus': University at Buffalo (North Campus)",
        " - 'alumni arena': Alumni Arena - University at Buffalo, 80 Coventry Rd, Buffalo, NY 14260",
        " - 'statler food commissary': Statler Food Commissary - University at Buffalo",
        " - 'commissary': Statler Food Commissary - University at Buffalo",
        " - 'commissary pick': Statler Food Commissary - University at Buffalo",
        " - 'hindu temple society': Hindu Cultural Society, 1595 N French Rd, Getzville, NY 14068",
        " - 'hindu cultural society': Hindu Cultural Society, 1595 N French Rd, Getzville, NY 14068",
        " - 'englewood ave': Englewood Ave, Buffalo, NY 14214",
        " - 'south englewood': Englewood Ave, Buffalo, NY 14214",
        " - 'lisbon': Lisbon Ave, Buffalo, NY 14214",
        " - 'bank of america, hertel avenue branch': Bank of America Financial Center, 1452 Hertel Ave, Buffalo, NY 14216",
        " - 'bofa, 7864 transit road': Bank of America (with Drive-thru ATM), 7864 Transit Rd, Williamsville, NY 14221",
        " - 'bank of america (with drive-thru atm)': Bank of America (with Drive-thru ATM), 7864 Transit Rd, Williamsville, NY 14221",
        " - 'bank of america financial center': Bank of America Financial Center, 1452 Hertel Ave, Buffalo, NY 14216",
        " - '102 affinity ln': 102 Affinity Ln, Cheektowaga, NY 14215",
        " - '54 gruner rd': 54 Gruner Rd, Cheektowaga, NY 14227",
        " - 'callodine ave': Callodine Ave, Amherst, NY 14226",
        " - 'niagara fls blvd': Niagara Falls Blvd, Buffalo, NY 14214",
        " - 'merrimac': Merrimac St, Buffalo, NY 14214",
        " - 'tyler st': Tyler St, Buffalo, NY 14214",
        " - 'springville ave': 248 Springville Ave, Buffalo, NY 14226",
        "3. Estimate the driving distance (in miles) and the one-way travel time (in minutes) between the start and end locations, based on standard driving routes and normal traffic. If the user mentions 'round trip' or 'return journey', still only calculate and return the values for one-way.",
        "4. If any value (start, end, or time) cannot be found in the request, set that JSON value to null.",
        "5. Output ONLY a valid JSON object with the following fields:",
        " - start: (official address or null)",
        " - end: (official address or null)",
        " - time: (string or null)",
        " - estimated_distance: (number or null)",
        " - estimated_duration: (number or null)",
        "For example, if the user says 'I need a ride from North Campus to the airport at 10:00 AM', you would return:",
        "{"start": "University at Buffalo (North Campus)", "end": "Buffalo Niagara International Airport, 4200 Genesee St, Cheektowaga, NY 14225", "time": "10:00 AM", "estimated_distance": 12, "estimated_duration": 25}",
        "Always use your street-level knowledge of Buffalo/UB and the mappings provided to normalize addresses."
        ]   `;

/**
 * Handles POST /api/parse-ride with the JSON body { text }.
 * Responds with { start, end, time } (each a string or null) or { error }.
 *
 * @param {Request} request The incoming request.
 * @param {string | undefined} apiKey The Gemini API key (server-only).
 * @returns {Promise<Response>}
 */
export async function handleParseRide(request, apiKey) {
    if (request.method !== "POST") {
        return jsonResponse({ error: "Use POST." }, 405, { Allow: "POST" });
    }
    if (!apiKey) {
        return jsonResponse({ error: "The server is missing GEMINI_API_KEY." }, 500);
    }

    let text;
    try {
        ({ text } = await request.json());
    } catch {
        return jsonResponse({ error: 'Send a JSON body like { "text": "..." }.' }, 400);
    }
    if (typeof text !== "string" || !text.trim()) {
        return jsonResponse({ error: "The ride request is empty." }, 400);
    }
    if (text.length > MAX_TEXT_LENGTH) {
        return jsonResponse({ error: `Keep the ride request under ${MAX_TEXT_LENGTH} characters.` }, 413);
    }

    try {
        return jsonResponse(await parseRideText(text.trim(), apiKey), 200);
    } catch (error) {
        // Gemini failed or replied with something unusable.
        return jsonResponse({ error: error.message }, 502);
    }
}

async function parseRideText(text, apiKey) {
    const response = await fetch(GEMINI_ENDPOINT, {
        method: "POST",
        // The header keeps the key out of URLs and request logs.
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({
            contents: [{ parts: [{ text }] }],
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            generationConfig: { responseMimeType: "application/json" },
        }),
    });

    if (!response.ok) {
        const reason = await readErrorMessage(response);
        throw new Error(`Gemini API request failed (Status: ${response.status})${reason ? `: ${reason}` : ""}`);
    }

    try {
        const result = await response.json();
        const { start = null, end = null, time = null } = JSON.parse(result.candidates[0].content.parts[0].text);
        return { start, end, time };
    } catch {
        throw new Error("Received invalid response from AI.");
    }
}

// Google explains a failed request in the body as { error: { message } }.
async function readErrorMessage(response) {
    try {
        const body = await response.json();
        return body?.error?.message ?? "";
    } catch {
        return "";
    }
}

function jsonResponse(body, status, headers = {}) {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
    });
}
