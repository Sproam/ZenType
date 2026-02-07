import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface TypingAreaProps {
  inputRef: React.RefObject<HTMLInputElement>;
  userInput: string;
  targetText: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isFinished: boolean;
}

const TypingArea: React.FC<TypingAreaProps> = ({ inputRef, userInput, targetText, onChange, isFinished }) => {
  // Focus input when clicking anywhere in area
  const handleClick = () => {
    inputRef.current?.focus();
  };

  // Auto focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="relative w-full max-w-3xl font-mono text-2xl leading-relaxed outline-none" onClick={handleClick}>
       {/* Hidden Input for capturing keystrokes */}
       <input
        ref={inputRef}
        type="text"
        className="absolute opacity-0 top-0 left-0 w-full h-full cursor-default -z-10"
        value={userInput}
        onChange={onChange}
        disabled={isFinished}
        autoFocus
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck="false"
      />

      {/* Text Display */}
      <div className="break-words select-none">
        {targetText.split('').map((char, index) => {
          const userChar = userInput[index];
          const isTyped = index < userInput.length;
          const isCorrect = isTyped && userChar === char;
          const isWrong = isTyped && userChar !== char;
          const isCursor = index === userInput.length;

          return (
            <span key={index} className="relative">
               {/* Cursor */}
                 {isCursor && !isFinished && (
                   <motion.span
                     className="typing-caret"
                     initial={{ opacity: 0.6, scaleY: 0.9 }}
                     animate={{ opacity: [0.9, 0.4, 0.9], scaleY: [0.95, 1, 0.95] }}
                     transition={{ repeat: Infinity, duration: 0.9 }}
                     aria-hidden="true"
                   />
                 )}

                 <motion.span
                className={clsx(
                    "transition-colors duration-100",
                    !isTyped && "text-gray-600",
                    isCorrect && "text-white",
                    isWrong && "text-incorrect bg-incorrect/10 rounded-sm"
                )}
                animate={isWrong ? { x: [0, -2, 2, -1, 1, 0] } : {}}
               >
                {char}
               </motion.span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

export default TypingArea;
