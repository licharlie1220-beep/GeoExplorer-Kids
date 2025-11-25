import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CountryGeoJsonProperties, QuizQuestion, GameStats } from '../types';

interface QuizPanelProps {
  countries: any[]; // The raw features array
  onClose: () => void;
}

const QuizPanel: React.FC<QuizPanelProps> = ({ countries, onClose }) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'hard'>('easy');
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [stats, setStats] = useState<GameStats>({ score: 0, total: 0, streak: 0 });
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Memoize valid countries to prevent array recreation on every render
  // This fixes the infinite loop / instability issue
  const validCountries = useMemo(() => {
    if (!countries) return [];
    return countries.filter(
      (c: any) => 
        c.properties.ISO_A2 && 
        c.properties.ISO_A2 !== "-99" && 
        c.properties.ADMIN
    );
  }, [countries]);

  const generateQuestion = useCallback(() => {
    if (validCountries.length < 4) return;

    // Filter based on difficulty (Population > 20M for easy)
    let pool = difficulty === 'easy' 
      ? validCountries.filter((c: any) => c.properties.POP_EST > 20000000)
      : validCountries;

    // Fallback if pool is too small
    if (pool.length < 4) pool = validCountries;

    // Select correct answer
    const correctIndex = Math.floor(Math.random() * pool.length);
    const correctCountry = pool[correctIndex].properties;

    // Select 3 distractors
    const options = [correctCountry];
    while (options.length < 4) {
      const random = validCountries[Math.floor(Math.random() * validCountries.length)].properties;
      // Ensure unique options
      if (!options.find(o => o.ADMIN === random.ADMIN)) {
        options.push(random);
      }
    }

    // Shuffle options
    const shuffledOptions = options.sort(() => Math.random() - 0.5);

    // Randomize Question Type
    const type = Math.random() > 0.5 ? 'flag-to-country' : 'country-to-flag';

    setQuestion({
      type,
      correctCountry,
      options: shuffledOptions
    });
    setSelectedOption(null);
    setIsCorrect(null);
  }, [difficulty, validCountries]);

  // Initial load or difficulty change
  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleAnswer = (option: CountryGeoJsonProperties) => {
    if (selectedOption) return; // Prevent multiple clicks

    const correct = option.ADMIN === question?.correctCountry.ADMIN;
    setSelectedOption(option.ADMIN);
    setIsCorrect(correct);

    setStats(prev => ({
      score: prev.score + (correct ? 1 : 0),
      total: prev.total + 1,
      streak: correct ? prev.streak + 1 : 0
    }));

    // Auto next question after delay
    setTimeout(() => {
      generateQuestion();
    }, 2000);
  };

  const getFlagUrl = (iso: string) => `https://flagcdn.com/w320/${iso.toLowerCase()}.png`;

  if (!question && validCountries.length === 0) {
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm text-white">
        <div className="animate-pulse">Loading World Data...</div>
      </div>
    );
  }

  if (!question) return <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 text-white">Preparing Quiz...</div>;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white/10 border border-white/20 rounded-3xl p-6 md:p-8 w-full max-w-2xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors z-10">
          <i className="fas fa-times text-2xl"></i>
        </button>

        {/* Header Stats */}
        <div className="flex justify-between items-center mb-4 shrink-0">
          <div className="flex gap-2 md:gap-4 text-xs md:text-sm">
            <div className="bg-blue-500/20 px-3 py-1.5 rounded-full border border-blue-500/40 text-blue-100 font-bold">
              Score: {stats.score}/{stats.total}
            </div>
            <div className="bg-orange-500/20 px-3 py-1.5 rounded-full border border-orange-500/40 text-orange-100 font-bold">
              Streak: {stats.streak} 🔥
            </div>
          </div>
          
          <div className="flex bg-gray-800 rounded-full p-1 ml-2">
            <button 
              onClick={() => setDifficulty('easy')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${difficulty === 'easy' ? 'bg-green-500 text-white' : 'text-gray-400'}`}
            >
              Junior
            </button>
            <button 
              onClick={() => setDifficulty('hard')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${difficulty === 'hard' ? 'bg-red-500 text-white' : 'text-gray-400'}`}
            >
              Expert
            </button>
          </div>
        </div>

        {/* Content Container - Scrollable if needed on small screens */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          
          {/* Question Area */}
          <div className="text-center mb-6">
            <h2 className="text-xl md:text-3xl font-black text-white mb-4 leading-tight">
              {question.type === 'flag-to-country' 
                ? "Which country does this flag belong to?" 
                : `Which flag belongs to ${question.correctCountry.ADMIN}?`}
            </h2>

            {question.type === 'flag-to-country' && (
              <div className="mx-auto w-48 h-32 md:w-64 md:h-40 rounded-xl overflow-hidden shadow-lg border-4 border-white/20 bg-gray-800 relative group">
                <img 
                  src={getFlagUrl(question.correctCountry.ISO_A2)} 
                  alt="Flag" 
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 pb-2">
            {question.options.map((option) => {
              const isSelected = selectedOption === option.ADMIN;
              const isTarget = option.ADMIN === question.correctCountry.ADMIN;
              
              // Determine visual state
              let btnClass = "bg-white/10 hover:bg-white/20 border-white/10 text-white hover:scale-[1.02]";
              if (selectedOption) {
                if (isTarget) btnClass = "bg-green-500 border-green-400 text-white scale-[1.02] shadow-[0_0_15px_rgba(34,197,94,0.5)]";
                else if (isSelected && !isTarget) btnClass = "bg-red-500 border-red-400 text-white opacity-80 shake";
                else btnClass = "bg-white/5 text-gray-500 opacity-30 grayscale cursor-not-allowed";
              }

              return (
                <button
                  key={option.ADMIN}
                  onClick={() => handleAnswer(option)}
                  disabled={!!selectedOption}
                  className={`group relative p-3 md:p-4 rounded-xl border-2 transition-all duration-300 flex items-center justify-center min-h-[70px] ${btnClass}`}
                >
                  {question.type === 'country-to-flag' ? (
                    <div className="w-24 h-16 rounded overflow-hidden shadow-sm pointer-events-none">
                        <img 
                          src={getFlagUrl(option.ISO_A2)} 
                          alt={option.ADMIN} 
                          className="w-full h-full object-cover"
                        />
                    </div>
                  ) : (
                    <span className="text-lg font-bold pointer-events-none">{option.ADMIN}</span>
                  )}
                  
                  {/* Feedback Icon */}
                  {selectedOption && isTarget && (
                    <div className="absolute -top-2 -right-2 bg-white text-green-600 rounded-full w-6 h-6 flex items-center justify-center shadow-lg animate-bounce">
                      <i className="fas fa-check text-xs"></i>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          
          {/* Helper Message */}
          <div className="text-center mt-4 h-8 flex items-center justify-center">
            {selectedOption && (
              <span className={`font-black text-xl md:text-2xl animate-pop-in ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>
                {isCorrect ? "Correct! 🎉" : `Oops! It was ${question.correctCountry.ADMIN}.`}
              </span>
            )}
          </div>
        </div>

      </div>
      <style>{`
        .shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes shake { 10%, 90% { transform: translate3d(-1px, 0, 0); } 20%, 80% { transform: translate3d(2px, 0, 0); } 30%, 50%, 70% { transform: translate3d(-4px, 0, 0); } 40%, 60% { transform: translate3d(4px, 0, 0); } }
        @keyframes pop-in { 0% { opacity: 0; transform: scale(0.5); } 100% { opacity: 1; transform: scale(1); } }
        .animate-pop-in { animation: pop-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </div>
  );
};

export default QuizPanel;