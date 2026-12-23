import AppHeader from './components/AppHeader';
import InputForm from './components/InputForm';
import ResultsDisplay from './components/ResultsDisplay';
import MyProfile from './profile/MyProfile';
import { useGoogleMapsScript } from './hooks/useGoogleMapsScript';
import { useRideEstimate } from './hooks/useRideEstimate';
import { useTheme } from './hooks/useTheme';

// IMPORTANT: Access environment variables for API keys
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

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
                    className="min-w-0 max-w-[520px] flex-[1_1_360px]"
                />
            </main>

            <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-2xl">
                <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
                    {(isLoading || error || results) && (
                        <div className="mb-8 pb-6 border-b border-gray-200">
                            {isLoading && <div className="loader"></div>}
                            {error && (
                                <div className="text-red-500 text-center p-4 bg-red-100 rounded-lg">
                                    {error}
                                </div>
                            )}
                            {results && <ResultsDisplay data={results} />}
                        </div>
                    )}
                    <MyProfile />
                </div>
            </div>
        </>
    );
}

export default App;
