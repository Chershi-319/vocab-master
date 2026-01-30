import React from 'react';
import { Deck } from '../types';
import { Clock, Trash2, ChevronRight, Book } from 'lucide-react';

interface HistorySidebarProps {
  history: Deck[];
  currentDeckId: string | undefined;
  onSelectDeck: (deck: Deck) => void;
  onDeleteDeck: (e: React.MouseEvent, id: string) => void;
  onNewDeck: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ 
  history, 
  currentDeckId, 
  onSelectDeck, 
  onDeleteDeck,
  onNewDeck 
}) => {
  return (
    <div className="w-full md:w-80 flex-shrink-0 flex flex-col h-full bg-white border-r border-slate-200">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white">
            <Book size={18} />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Vocab Master</h1>
        </div>
        
        <button 
          onClick={onNewDeck}
          className="w-full py-2 px-4 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors shadow-sm"
        >
          + Create New List
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-2">History</h2>
        
        {history.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-20" />
            No history yet
          </div>
        ) : (
          history.map((deck) => (
            <div
              key={deck.id}
              onClick={() => onSelectDeck(deck)}
              className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all duration-200 border
                ${currentDeckId === deck.id 
                  ? 'bg-brand-50 border-brand-200 shadow-sm' 
                  : 'bg-transparent border-transparent hover:bg-slate-50 hover:border-slate-200'
                }`}
            >
              <div className="flex-1 min-w-0">
                <h3 className={`font-medium text-sm truncate ${currentDeckId === deck.id ? 'text-brand-900' : 'text-slate-700'}`}>
                  {deck.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {new Date(deck.timestamp).toLocaleDateString()} • {deck.words.length} words
                </p>
              </div>
              
              <button
                onClick={(e) => onDeleteDeck(e, deck.id)}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
              
              {currentDeckId === deck.id && (
                <ChevronRight size={16} className="text-brand-500 ml-1" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistorySidebar;
