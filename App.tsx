import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid'; // We need a UUID generator, but standard way in pure react without library:
import InputSection from './components/InputSection';
import WordCard from './components/WordCard';
import HistorySidebar from './components/HistorySidebar';
import { WordItem, Deck, GenerationStatus } from './types';
import { saveDeck, getHistory, deleteDeck } from './services/storageService';
import { Menu, X } from 'lucide-react';

// Simple UUID polyfill
const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const App: React.FC = () => {
  const [history, setHistory] = useState<Deck[]>([]);
  const [currentDeck, setCurrentDeck] = useState<Deck | null>(null);
  const [status, setStatus] = useState<GenerationStatus>({ isGenerating: false, message: '' });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load history on mount
  useEffect(() => {
    const loadedHistory = getHistory();
    setHistory(loadedHistory);
    if (loadedHistory.length > 0) {
      setCurrentDeck(loadedHistory[0]);
    }
  }, []);

  const handleWordsGenerated = useCallback((words: WordItem[]) => {
    if (words.length === 0) {
        setStatus({ isGenerating: false, message: '', error: "No valid English words found." });
        return;
    }

    const title = words.length > 0 
      ? `${words[0].word} ${words.length > 1 ? '& more' : ''}`
      : 'Untitled List';

    const newDeck: Deck = {
      id: generateId(),
      timestamp: Date.now(),
      title,
      words
    };

    saveDeck(newDeck);
    setHistory(prev => [newDeck, ...prev]);
    setCurrentDeck(newDeck);
    setStatus({ isGenerating: false, message: '' });
  }, []);

  const handleDeleteDeck = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updatedHistory = deleteDeck(id);
    setHistory(updatedHistory);
    
    if (currentDeck?.id === id) {
      setCurrentDeck(updatedHistory.length > 0 ? updatedHistory[0] : null);
    }
  };

  const handleNewDeck = () => {
      setCurrentDeck(null); // Null means showing the input screen
      if (window.innerWidth < 768) {
          setIsSidebarOpen(false);
      }
  };

  const handleSelectDeck = (deck: Deck) => {
      setCurrentDeck(deck);
      if (window.innerWidth < 768) {
          setIsSidebarOpen(false);
      }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Desktop: Static, Mobile: Fixed */}
      <div className={`fixed inset-y-0 left-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 ease-in-out h-full shadow-2xl md:shadow-none`}>
        <HistorySidebar 
          history={history}
          currentDeckId={currentDeck?.id}
          onSelectDeck={handleSelectDeck}
          onDeleteDeck={handleDeleteDeck}
          onNewDeck={handleNewDeck}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full min-w-0">
        
        {/* Mobile Header */}
        <header className="md:hidden flex items-center p-4 bg-white border-b border-slate-200 flex-shrink-0">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-slate-600">
                <Menu size={24} />
            </button>
            <h1 className="ml-2 font-bold text-lg text-slate-800">Vocab Master</h1>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-5xl mx-auto w-full">
            
            {/* Input Section - Shown if no deck is selected OR if explicitly "New Deck" mode (which sets deck to null) 
                Actually, let's keep input always at top for "Quick Add" feeling? 
                No, user asked for history viewing. Let's toggle.
                If currentDeck is null, we show input.
            */}

            {!currentDeck ? (
                <div className="max-w-2xl mx-auto py-12 animate-fade-in-up">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">What are we learning today?</h2>
                        <p className="text-slate-500">Paste your raw text, list of words, or upload a photo of your book page.</p>
                    </div>
                    <InputSection 
                        onGenerated={handleWordsGenerated} 
                        status={status} 
                        setStatus={setStatus} 
                    />
                </div>
            ) : (
                <div className="animate-fade-in">
                    <div className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
                        <div>
                            <h2 className="text-3xl font-bold text-slate-900">{currentDeck.title}</h2>
                            <p className="text-slate-400 mt-1">Created on {new Date(currentDeck.timestamp).toLocaleDateString()}</p>
                        </div>
                        <div className="hidden md:block">
                             <button 
                                onClick={handleNewDeck}
                                className="text-sm text-brand-600 font-medium hover:text-brand-700 hover:underline"
                            >
                                Start New List
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                        {currentDeck.words.map((item, idx) => (
                            <WordCard key={`${item.word}-${idx}`} item={item} />
                        ))}
                    </div>
                </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
