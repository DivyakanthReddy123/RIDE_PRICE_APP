import AppHeader from './components/AppHeader';
import InputForm from './components/InputForm';
import QuoteCard from './components/QuoteCard';
import RouteMap from './components/RouteMap';
import MyProfile from './profile/MyProfile';
import { useGoogleMapsScript } from './hooks/useGoogleMapsScript';
import { useRideEstimate } from './hooks/useRideEstimate';
import { useTheme } from './hooks/useTheme';

// IMPORTANT: Access environment variables for API keys
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// The form and the quote share a row on wide screens and stack on narrow ones.
const CARD_COLUMN = 'min-w-0 max-w-[520px] flex-[1_1_360px]';

function App() {
    const { theme, toggleTheme } = useTheme();
    const isMapsScriptLoaded = useGoogleMapsScript(GOOGLE_MAPS_API_KEY);
    const { inputs, setInputs, results, isLoading, error, calculateEstimate } = useRideEstimate({
        geminiApiKey: GEMINI_API_KEY,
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
                <QuoteCard data={results} isLoading={isLoading} error={error} className={CARD_COLUMN} />

                {/* Only Google Maps estimates have a route; a manual distance does not. */}
                {results?.directionsResult && (
                    <RouteMap
                        directions={results.directionsResult}
                        theme={theme}
                        className="min-w-0 max-w-[1064px] flex-[1_1_100%]"
                    />
                )}
            </main>

            <section aria-labelledby="about-title" className="mx-auto max-w-[1104px] px-5 pt-2">
                <div className="glass flex flex-col items-center gap-6 rounded-[36px] px-5 py-11 text-center">
                    <div className="flex flex-col gap-1.5">
                        <p className="text-[13px] leading-[18px] font-semibold tracking-[0.08em] text-muted uppercase">About</p>
                        <h2 id="about-title" className="text-[30px] leading-9 font-bold tracking-[-0.02em]">
                            Meet the developer
                        </h2>
                    </div>
                    <MyProfile />
                </div>
            </section>

            <footer className="mx-auto flex max-w-[1104px] justify-center px-5 pt-3.5 pb-7">
                <p className="rounded-2xl border border-[var(--field-border)] bg-[var(--field-bg)] px-4 py-2 text-center text-[13px] leading-5 text-soft">
                    © {new Date().getFullYear()} Ride Price Calculator · Built with React, Google Maps and Gemini
                </p>
            </footer>
        </>
    );
}

export default App;
