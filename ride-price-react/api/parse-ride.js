import { handleParseRide } from "../server/parseRide.js";

// Vercel Function: POST /api/parse-ride turns a ride request into
// { start, end, time }. GEMINI_API_KEY is a server-only environment variable
// (no VITE_ prefix), so it is never built into the page.
export default {
    fetch(request) {
        return handleParseRide(request, process.env.GEMINI_API_KEY);
    },
};
