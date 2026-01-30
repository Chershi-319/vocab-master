import React, { useCallback } from 'react';
import { Volume2 } from 'lucide-react';

interface AudioButtonProps {
  text: string;
}

const AudioButton: React.FC<AudioButtonProps> = ({ text }) => {
  const speak = useCallback((e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering parent hover/click events if any
    
    if (!window.speechSynthesis) return;

    // Cancel any current speaking
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US'; // Default to US English
    utterance.rate = 0.9; // Slightly slower for clarity

    window.speechSynthesis.speak(utterance);
  }, [text]);

  return (
    <button 
      onClick={speak}
      className="p-2 rounded-full hover:bg-brand-100 text-brand-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
      title="Listen to pronunciation"
      aria-label={`Listen to ${text}`}
    >
      <Volume2 size={20} />
    </button>
  );
};

export default AudioButton;
