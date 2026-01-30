export interface WordItem {
  word: string;
  phonetic: string;
  meaning: string;
  example: string;
  note?: string;
}

export interface Deck {
  id: string;
  timestamp: number;
  title: string; // Usually the first few words or a date string
  words: WordItem[];
}

export interface GenerationStatus {
  isGenerating: boolean;
  message: string;
  error?: string;
}
