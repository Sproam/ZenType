import { useCallback, useEffect, useRef, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import Layout from './components/Layout';
import TypingArea from './components/TypingArea';
import StatsBar from './components/StatsBar';
import ResultModal from './components/ResultModal';
import { useTyping } from './hooks/useTyping';

function App() {
  const [loading, setLoading] = useState(true);
  const [customText, setCustomText] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const normalizeText = useCallback((text: string) => {
    return text.replace(/[’‘]/g, "'").replace(/\u00a0/g, ' ');
  }, []);
  
  // Initial setup hook - placeholder text until loaded
  const { 
    userInput, 
    targetText, 
    wpm, 
    accuracy, 
    isFinished, 
    handleInput, 
    reset, 
    inputRef 
  } = useTyping("Loading...");

  const resetWithText = useCallback((text: string) => {
    reset(text);
  }, [reset]);

  const fetchWords = useCallback(async () => {
    try {
      setLoading(true);
      setCustomText(null);
      const words = await invoke<string[]>('get_word_list', { category: 'english' });
      // Helper to shuffle and pick n words
      const shuffled = words.sort(() => 0.5 - Math.random()).slice(0, 30);
      const newText = normalizeText(shuffled.join(' '));
      resetWithText(newText);
    } catch (error) {
      console.error("Failed to fetch words:", error);
      resetWithText("Failed to load words from backend.");
    } finally {
      setLoading(false);
    }
  }, [resetWithText]);

  useEffect(() => {
    fetchWords();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab') {
        event.preventDefault();
        if (customText) {
          resetWithText(customText);
        } else {
          fetchWords();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customText, fetchWords, resetWithText]);

  useEffect(() => {
    if (isFinished) {
      // Save record
      invoke('save_record', { 
         wpm: wpm, 
         accuracy: accuracy, 
         duration: 0 // We didn't track duration strictly in hook, could add later
      }).catch(err => console.error("Failed to save:", err));
    }
  }, [isFinished, wpm, accuracy]);

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = normalizeText(String(reader.result || '').replace(/\s+/g, ' ').trim());
      if (text.length === 0) {
        return;
      }
      setCustomText(text);
      setLoading(false);
      resetWithText(text);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <Layout>
      <div className="w-full max-w-4xl flex flex-col items-center">
        {/* Header/Stats */}
        <StatsBar 
            wpm={wpm} 
            accuracy={accuracy} 
            progress={targetText.length > 0 ? (userInput.length / targetText.length) * 100 : 0} 
        />

        {/* Typing Area */}
        {loading ? (
             <div className="text-subtext animate-pulse">Loading ZenType...</div>
        ) : (
            <TypingArea 
                inputRef={inputRef}
                userInput={userInput}
                targetText={targetText}
                onChange={handleInput}
                isFinished={isFinished}
            />
        )}

        {/* Instructions/Hint */}
        <div className="mt-10 flex items-center gap-3 text-subtext text-sm opacity-80">
          <span>
            Press <span className="bg-surface px-2 py-1 rounded mx-1">Tab</span> to restart
          </span>
          <span className="opacity-40">|</span>
          <button
            type="button"
            className="px-3 py-1.5 rounded bg-surface/70 hover:bg-surface transition"
            onClick={handlePickFile}
          >
            Import text
          </button>
          {customText && (
            <span className="opacity-60">Using custom text</span>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.log,.csv,.json"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>

      <ResultModal 
        isOpen={isFinished} 
        wpm={wpm} 
        accuracy={accuracy}
        onRestart={fetchWords}
      />
    </Layout>
  );
}

export default App;
