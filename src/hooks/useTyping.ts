import { useState, useCallback, useRef } from 'react';

export interface TypingState {
  userInput: string;
  targetText: string;
  startTime: number | null;
  wpm: number;
  accuracy: number;
  isFinished: boolean;
  wordHistory: { original: string, typed: string, isCorrect: boolean }[];
}

export const useTyping = (initialText: string) => {
  const [userInput, setUserInput] = useState('');
  const [targetText, setTargetText] = useState(initialText);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [isFinished, setIsFinished] = useState(false);
  
  // Ref to store intervals/timeouts if needed, although simple state calc is usually enough
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset function
  const reset = useCallback((newText: string) => {
    setUserInput('');
    setTargetText(newText);
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setIsFinished(false);
    if (inputRef.current) inputRef.current.focus();
  }, []);

  const calculateStats = useCallback((currentInput: string) => {
    if (!startTime) return;
    
    // WPM Calculation
    // Standard: (All typed characters / 5) / Time (min)
    const timeElapsedRef = (Date.now() - startTime) / 1000 / 60; // in minutes
    if (timeElapsedRef <= 0) return;
    
    const wordsTyped = currentInput.length / 5;
    const currentWpm = Math.round(wordsTyped / timeElapsedRef);
    setWpm(currentWpm); // Don't allow negative

    // Accuracy Calculation
    let errorCount = 0;
    for (let i = 0; i < currentInput.length; i++) {
        if (i < targetText.length && currentInput[i] !== targetText[i]) {
            errorCount++;
        }
    }
    const currentAccuracy = Math.max(0, Math.round(((currentInput.length - errorCount) / currentInput.length) * 100));
    setAccuracy(currentAccuracy || 100);
  }, [startTime, targetText]);

  const handleInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    if (isFinished) return;

    if (!startTime) {
      setStartTime(Date.now());
    }

    setUserInput(value);
    calculateStats(value);

    // Check finish condition
    if (value.length >= targetText.length) {
      if (value === targetText) {
          setIsFinished(true);
      } else {
        // Optional: Block finishing if incorrect? 
        // For ZenType, we might allow finishing or just stop accepting if length met.
        // Let's assume we want them to correct it, but for now we stop.
        if (value.length === targetText.length) {
             setIsFinished(true);
        }
      }
    }
  }, [isFinished, startTime, calculateStats, targetText]);

  // Handle errors immediately on render or useEffect?
  // We calculated above.

  return {
    userInput,
    targetText,
    startTime,
    wpm,
    accuracy,
    isFinished,
    handleInput,
    reset,
    inputRef
  };
};
