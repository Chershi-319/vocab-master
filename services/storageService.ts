import { Deck } from '../types';

const STORAGE_KEY = 'vocab_master_history';

export const saveDeck = (deck: Deck): void => {
  const existingData = localStorage.getItem(STORAGE_KEY);
  let history: Deck[] = existingData ? JSON.parse(existingData) : [];
  
  // Add new deck to the beginning
  history = [deck, ...history];
  
  // Optional: Limit history to last 50 items to prevent storage bloat
  if (history.length > 50) {
    history = history.slice(0, 50);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
};

export const getHistory = (): Deck[] => {
  const existingData = localStorage.getItem(STORAGE_KEY);
  return existingData ? JSON.parse(existingData) : [];
};

export const deleteDeck = (id: string): Deck[] => {
  const existingData = localStorage.getItem(STORAGE_KEY);
  if (!existingData) return [];
  
  const history: Deck[] = JSON.parse(existingData);
  const newHistory = history.filter(d => d.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
  return newHistory;
};
