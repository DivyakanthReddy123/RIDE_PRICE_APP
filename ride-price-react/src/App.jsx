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

            <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-2xl">
                <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
                    <MyProfile />
                </div>
            </div>
        </>
    );
}

export default App;
