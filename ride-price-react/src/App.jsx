import AppHeader from './components/AppHeader';
import InputForm from './components/InputForm';
import QuoteCard from './components/QuoteCard';
import RouteMap from './components/RouteMap';
import DeveloperButton from './profile/DeveloperButton';
import { useGoogleMapsScript } from './hooks/useGoogleMapsScript';
import { useRideEstimate } from './hooks/useRideEstimate';
import { useTheme } from './hooks/useTheme';

// The Maps key is used in the browser by design. The Gemini key stays on the
// server (see api/parse-ride.js).
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// The form and the quote share a row on wide screens and stack on narrow ones.
const CARD_COLUMN = 'min-w-0 max-w-[520px] flex-[1_1_360px]';

function App() {
    const { theme, toggleTheme } = useTheme();
    const isMapsScriptLoaded = useGoogleMapsScript(GOOGLE_MAPS_API_KEY);
    const { inputs, setInputs, results, isLoading, error, calculateEstimate, home, changeHome } = useRideEstimate({
        isMapsScriptLoaded,
    });

    return (
        <>
            <div aria-hidden="true" className="contour-bg" />
            <AppHeader theme={theme} onToggleTheme={toggleTheme} />

            <main className="mx-auto flex max-w-[1104px] flex-wrap items-stretch justify-center gap-6 px-5 pt-5 pb-6">
                <InputForm
                    inputs={inputs}
                    setInputs={setInputs}
                    onCalculate={calculateEstimate}
                    isLoading={isLoading}
                    isMapsScriptLoaded={isMapsScriptLoaded}
                    className={CARD_COLUMN}
                />
                <QuoteCard
                    data={results}
                    isLoading={isLoading}
                    error={error}
                    home={home}
                    onHomeChange={changeHome}
                    isMapsScriptLoaded={isMapsScriptLoaded}
                    className={CARD_COLUMN}
                />

                {/* Only Google Maps estimates have a route; a manual distance does not. */}
                {(results?.isRoutePending || results?.directionsResult) && (
                    <RouteMap
                        directions={results.directionsResult}
                        theme={theme}
                        className="min-w-0 max-w-[1064px] flex-[1_1_100%]"
                    />
                )}
            </main>

            <footer className="mx-auto flex max-w-[1104px] flex-wrap items-center justify-center gap-3 px-5 pb-7">
                <DeveloperButton />
                <p className="glass flex min-h-11 items-center rounded-[22px] px-4 py-2 text-center text-small text-soft">
                    © {new Date().getFullYear()} Ride Price Calculator · Built with React, Google Maps and Gemini
                </p>
            </footer>
        </>
    );
}

export default App;
