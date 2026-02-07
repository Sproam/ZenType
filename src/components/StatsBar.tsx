import React from 'react';
import { motion } from 'framer-motion';

interface StatsBarProps {
  wpm: number;
  accuracy: number;
  progress: number;
}

const StatsBar: React.FC<StatsBarProps> = ({ wpm, accuracy, progress }) => {
  return (
    <div className="w-full max-w-3xl mb-8 flex items-center justify-between text-xl">
      <div className="flex gap-8">
        <div className="flex flex-col">
           <span className="text-xs text-subtext uppercase">WPM</span>
           <span className="text-primary font-bold">{wpm}</span>
        </div>
        <div className="flex flex-col">
           <span className="text-xs text-subtext uppercase">ACC</span>
           <span className="text-primary font-bold">{accuracy}%</span>
        </div>
      </div>
      
      {/* Progress Line (Optional visual flair) */}
      <div className="hidden sm:block flex-1 mx-8 h-1 bg-surface rounded-full overflow-hidden">
        <motion.div 
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 100 }}
        />
      </div>
    </div>
  );
};

export default StatsBar;
