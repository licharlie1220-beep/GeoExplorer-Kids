import React from 'react';
import { CountryInfo, SelectedCountry } from '../types';

interface InfoPanelProps {
  selectedCountry: SelectedCountry | null;
  countryInfo: CountryInfo | null;
  isLoading: boolean;
  onClose: () => void;
}

const InfoPanel: React.FC<InfoPanelProps> = ({ selectedCountry, countryInfo, isLoading, onClose }) => {
  if (!selectedCountry) return null;

  // Flag URL based on ISO code
  const flagUrl = selectedCountry.isoCode 
    ? `https://flagcdn.com/w640/${selectedCountry.isoCode.toLowerCase()}.png`
    : `https://picsum.photos/400/300`; // Fallback

  return (
    <div className="absolute top-4 right-4 w-full max-w-sm md:w-96 bg-gray-900/90 backdrop-blur-md text-white rounded-3xl shadow-2xl border border-white/20 overflow-hidden flex flex-col max-h-[90vh] transition-all duration-300 z-50 animate-fade-in-right">
      
      {/* Header Image (Flag) */}
      <div className="relative h-48 w-full bg-gray-800 shrink-0">
        <img 
          src={flagUrl} 
          alt={`${selectedCountry.name} Flag`} 
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://picsum.photos/400/300";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 to-transparent"></div>
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 w-8 h-8 flex items-center justify-center transition-colors backdrop-blur-sm"
        >
          <i className="fas fa-times"></i>
        </button>
        
        <div className="absolute bottom-4 left-6">
          <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 drop-shadow-sm">
            {selectedCountry.name}
          </h2>
          {countryInfo && (
            <p className="text-gray-300 text-sm mt-1 flex items-center gap-2">
              <i className="fas fa-map-pin text-red-400"></i> {countryInfo.capital}
            </p>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-700 rounded w-full"></div>
            <div className="h-4 bg-gray-700 rounded w-5/6"></div>
            <div className="h-24 bg-gray-700 rounded w-full mt-4"></div>
          </div>
        ) : countryInfo ? (
          <div className="space-y-6">
            
            {/* Description */}
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
              <p className="text-lg leading-relaxed text-blue-100">
                {countryInfo.description}
              </p>
            </div>

            {/* Fun Fact */}
            <div className="bg-yellow-500/20 p-4 rounded-2xl border border-yellow-500/30">
              <h3 className="text-yellow-400 font-bold mb-2 flex items-center gap-2">
                <i className="fas fa-lightbulb"></i> Fun Fact
              </h3>
              <p className="text-yellow-100 italic">"{countryInfo.funFact}"</p>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                <h4 className="text-green-400 text-xs uppercase font-bold mb-1">Famous Food</h4>
                <p className="text-white text-sm"><i className="fas fa-utensils mr-1"></i> {countryInfo.food}</p>
              </div>
              <div className="bg-purple-500/10 p-3 rounded-xl border border-purple-500/20">
                <h4 className="text-purple-400 text-xs uppercase font-bold mb-1">Say Hello</h4>
                <p className="text-white text-sm"><i className="fas fa-comment-dots mr-1"></i> {countryInfo.greeting}</p>
              </div>
            </div>

          </div>
        ) : (
          <div className="text-center text-gray-400 py-10">
            <p>Could not load information regarding this magical place.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfoPanel;
