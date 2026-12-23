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

            <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-2xl">
                <main className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
                    <InputForm
                        inputs={inputs}
                        setInputs={setInputs}
                        onCalculate={calculateEstimate}
                        isLoading={isLoading}
                    />

                    {(isLoading || error || results) && (
                        <div className="mt-8 pt-6 border-t border-gray-200">
                            {isLoading && <div className="loader"></div>}
                            {error && (
                                <div className="text-red-500 text-center p-4 bg-red-100 rounded-lg">
                                    {error}
                                </div>
                            )}
                            {results && <ResultsDisplay data={results} />}
                        </div>
                    )}
                    <div className="mt-8">
                        <MyProfile />
                    </div>
                </main>
            </div>
        </>
    );
}

export default App;
