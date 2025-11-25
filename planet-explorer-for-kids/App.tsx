import React, { useState, useEffect } from 'react';
import Globe from './components/Globe';
import InfoPanel from './components/InfoPanel';
import QuizPanel from './components/QuizPanel';
import { fetchCountryInfo } from './services/geminiService';
import { SelectedCountry, CountryInfo } from './types';

const App: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState<SelectedCountry | null>(null);
  const [countryInfo, setCountryInfo] = useState<CountryInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  
  // Quiz State
  const [isQuizMode, setIsQuizMode] = useState(false);
  
  // Data State
  const [geoJsonData, setGeoJsonData] = useState<any>({ features: [] });
  const [infoCache, setInfoCache] = useState<Record<string, CountryInfo>>({});

  useEffect(() => {
    // Load GeoJSON data at App level so both Globe and Quiz can use it
    fetch('https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(data => {
        // Filter out Taiwan per user request so it is not treated as a separate country
        const filteredFeatures = data.features.filter((f: any) => 
          f.properties.ADMIN !== "Taiwan" && f.properties.ISO_A2 !== "TW"
        );
        setGeoJsonData({ ...data, features: filteredFeatures });
      });
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (!selectedCountry) return;

      setIsPanelOpen(true);
      setCountryInfo(null); // Reset current info while loading

      // Check cache first
      if (infoCache[selectedCountry.name]) {
        setCountryInfo(infoCache[selectedCountry.name]);
        return;
      }

      setIsLoading(true);
      const info = await fetchCountryInfo(selectedCountry.name);
      setIsLoading(false);

      if (info) {
        setCountryInfo(info);
        setInfoCache(prev => ({ ...prev, [selectedCountry.name]: info }));
      }
    };

    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCountry]);

  const handleClosePanel = () => {
    setIsPanelOpen(false);
    setSelectedCountry(null);
  };

  const toggleQuizMode = () => {
    setIsQuizMode(!isQuizMode);
    if (!isQuizMode) {
      // Close info panel when starting quiz
      setIsPanelOpen(false);
      setSelectedCountry(null);
    }
  };

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden font-nunito">
      
      {/* 3D Globe */}
      <div className="absolute inset-0 z-0">
        <Globe 
          countries={geoJsonData}
          onCountrySelect={!isQuizMode ? setSelectedCountry : () => {}} 
          capitalMarker={isPanelOpen && countryInfo ? countryInfo : null}
        />
      </div>

      {/* Title Overlay */}
      <div className={`absolute top-6 left-6 z-10 pointer-events-none transition-opacity duration-300 ${isQuizMode ? 'opacity-0' : 'opacity-100'}`}>
        <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
          Earth Explorer
        </h1>
        <p className="text-white/80 text-lg ml-1 font-semibold drop-shadow-md">
          Spin the world & click a country! 🌍
        </p>
      </div>

      {/* Main Controls */}
      <div className="absolute top-6 right-6 z-40 flex gap-4">
        <button 
          onClick={toggleQuizMode}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 px-6 py-3 rounded-full font-bold shadow-lg transition-all hover:scale-105 flex items-center gap-2"
        >
          {isQuizMode ? (
             <>
               <i className="fas fa-globe-americas text-cyan-400"></i> Explore Mode
             </>
          ) : (
             <>
               <i className="fas fa-gamepad text-yellow-400"></i> Play Quiz
             </>
          )}
        </button>
      </div>

      {/* Instructions / Hint (Bottom Left) */}
      {!isPanelOpen && !isQuizMode && (
        <div className="absolute bottom-10 left-6 z-10 max-w-xs animate-bounce">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 text-white shadow-xl">
             <p className="font-bold flex items-center gap-2">
               <i className="fas fa-hand-pointer text-yellow-400"></i>
               Click on any country to discover fun facts!
             </p>
          </div>
        </div>
      )}

      {/* Info Panel */}
      {isPanelOpen && !isQuizMode && (
        <InfoPanel 
          selectedCountry={selectedCountry}
          countryInfo={countryInfo}
          isLoading={isLoading}
          onClose={handleClosePanel}
        />
      )}

      {/* Quiz Modal */}
      {isQuizMode && (
        <QuizPanel 
          countries={geoJsonData.features}
          onClose={() => setIsQuizMode(false)}
        />
      )}
      
      {/* Footer Credits */}
      <div className="absolute bottom-2 right-4 text-white/30 text-xs z-10 pointer-events-none">
        Powered by Gemini & React Globe GL
      </div>
    </div>
  );
};

export default App;