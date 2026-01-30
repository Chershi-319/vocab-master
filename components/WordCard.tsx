import React from 'react';
import { WordItem } from '../types';
import AudioButton from './AudioButton';
import { Info, BookOpen, Quote } from 'lucide-react';

interface WordCardProps {
  item: WordItem;
}

const WordCard: React.FC<WordCardProps> = ({ item }) => {
  return (
    <div className="group relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
      {/* Visible Header Section */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{item.word}</h3>
          {/* Phonetic is visible but styled subtly */}
          <p className="text-slate-500 font-mono mt-1 text-sm">{item.phonetic || '/.../'}</p>
        </div>
        <AudioButton text={item.word} />
      </div>

      {/* Hidden Content Section - Revealed on Hover */}
      <div className="p-6 space-y-4 relative">
        
        {/* The overlay that blurs content until hover */}
        <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-10 flex flex-col items-center justify-center transition-opacity duration-300 opacity-100 group-hover:opacity-0 pointer-events-none group-hover:pointer-events-auto">
          <span className="text-slate-400 font-medium text-sm uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse"></span>
            Hover to Reveal
          </span>
        </div>

        {/* The actual content */}
        <div className="transition-all duration-300 filter blur-sm group-hover:blur-0">
          
          {/* Meaning */}
          <div className="flex gap-3 items-start">
            <div className="mt-1 min-w-[20px] text-brand-500">
              <BookOpen size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase mb-0.5">Meaning</p>
              <p className="text-slate-800 font-medium text-lg leading-snug">{item.meaning}</p>
            </div>
          </div>

          {/* Example */}
          <div className="flex gap-3 items-start">
            <div className="mt-1 min-w-[20px] text-brand-500">
              <Quote size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase mb-0.5">Example</p>
              <p className="text-slate-600 italic leading-relaxed">"{item.example}"</p>
            </div>
          </div>

          {/* Notes (Optional) */}
          {item.note && (
            <div className="flex gap-3 items-start pt-2 border-t border-slate-100 mt-2">
               <div className="mt-1 min-w-[20px] text-amber-500">
                <Info size={18} />
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                <span className="font-semibold text-slate-600">Note:</span> {item.note}
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default WordCard;
