import React, { useState, useRef } from 'react';
import { Camera, Image as ImageIcon, Send, Loader2, X } from 'lucide-react';
import { processTextToWords, processImageToWords } from '../services/geminiService';
import { WordItem, GenerationStatus } from '../types';

interface InputSectionProps {
  onGenerated: (words: WordItem[]) => void;
  status: GenerationStatus;
  setStatus: (status: GenerationStatus) => void;
}

const InputSection: React.FC<InputSectionProps> = ({ onGenerated, status, setStatus }) => {
  const [inputText, setInputText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextSubmit = async () => {
    if (!inputText.trim()) return;

    setStatus({ isGenerating: true, message: 'Analyzing text...' });
    try {
      const words = await processTextToWords(inputText);
      onGenerated(words);
      setInputText(''); // Clear on success
    } catch (error) {
      setStatus({ isGenerating: false, message: '', error: 'Failed to process text. Please try again.' });
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatus({ isGenerating: true, message: 'Scanning image...' });
    
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64String = reader.result as string;
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64Data = base64String.split(',')[1];
        
        setStatus({ isGenerating: true, message: 'Extracting vocabulary...' });
        const words = await processImageToWords(base64Data, file.type);
        onGenerated(words);
        
        // Reset file input
        if (fileInputRef.current) fileInputRef.current.value = '';
      } catch (error) {
         setStatus({ isGenerating: false, message: '', error: 'Failed to process image. Make sure text is clear.' });
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          New Vocabulary List
        </label>
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste text here (e.g., 'apple, banana, sophisticated algorithm'). Chinese mixed text is okay, I will filter it."
          className="w-full h-32 p-4 rounded-xl border border-slate-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 resize-none text-slate-700 placeholder:text-slate-400 transition-all"
        />
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="flex gap-2 w-full sm:w-auto">
           {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
          
          <button
            onClick={triggerFileSelect}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors font-medium text-sm"
          >
            <Camera size={18} />
            <span className="hidden sm:inline">Photo / Image</span>
            <span className="sm:hidden">Photo</span>
          </button>
        </div>

        <button
          onClick={handleTextSubmit}
          disabled={!inputText.trim() || status.isGenerating}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-white font-medium transition-all shadow-md
            ${!inputText.trim() || status.isGenerating 
              ? 'bg-slate-300 cursor-not-allowed shadow-none' 
              : 'bg-brand-600 hover:bg-brand-700 hover:shadow-lg active:scale-95'
            }`}
        >
          {status.isGenerating ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Processing...
            </>
          ) : (
            <>
              Generate Flashcards
              <Send size={18} />
            </>
          )}
        </button>
      </div>

       {status.error && (
        <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-center justify-between animate-fade-in">
          <span>{status.error}</span>
          <button onClick={() => setStatus({...status, error: undefined})}><X size={16}/></button>
        </div>
      )}
      
      {status.isGenerating && !status.error && (
        <div className="mt-4 p-3 bg-brand-50 text-brand-700 rounded-lg text-sm flex items-center gap-2 animate-pulse">
           <Loader2 className="animate-spin" size={16} />
           <span>{status.message}</span>
        </div>
      )}
    </div>
  );
};

export default InputSection;
