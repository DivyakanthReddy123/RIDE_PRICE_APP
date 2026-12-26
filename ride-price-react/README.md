# Ride Price Calculator

Works out what to charge for a ride. Describe the trip in plain words ("North
Campus to the airport at 10 am") or enter the pickup and drop-off. The app shows
three price options, your gas cost and the route on a map.

It is tuned for Buffalo, NY: short names such as "airport" or "north campus"
become full addresses.

## How it works

1. The browser sends the ride request to `/api/parse-ride`, a server function.
   Addresses picked from Google's suggestions skip this step and the next.
2. The function asks Gemini for the pickup, drop-off and time. The Gemini key
   never reaches the browser.
3. The browser gets the miles from Google Maps and calculates the prices.
4. The route on the map follows a moment later. Google needs longer for it,
   most of all when the two places are far apart.

## Your home address

My gas cost includes the drive from your home to the pickup, and from the
drop-off back home. Press **Set home** below the gas cost to choose the address,
and **Change home** when you move. It is saved in that browser only, so set it
once on each device.

## Getting started

You need Node.js 20.19+ or 22.12+.

```bash
npm install
cp .env.example .env.local
```

Fill in both keys in `.env.local`, then start the app:

```bash
npm run dev
```

## API keys

| Variable | Used by | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Server only | Create it in [Google AI Studio](https://aistudio.google.com/apikey). Never add a `VITE_` prefix: Vite puts `VITE_` variables in the page. |
| `VITE_GOOGLE_MAPS_API_KEY` | Browser | Visible to visitors by design. In the Google Cloud console, restrict it to your site's addresses and to these APIs: Maps JavaScript, Places, Directions and Distance Matrix. |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app and `/api/parse-ride` locally |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the build and `/api/parse-ride` locally |
| `npm run lint` | Runs ESLint |

## Deploying to Vercel

1. Import the repository and set **Root Directory** to `ride-price-react`.
2. In **Settings → Environment Variables**, add both variables from
   `.env.example` for Production and Preview.
3. Redeploy. Changed variables apply only to new deployments.

Vercel turns `api/parse-ride.js` into a server function on its own.
