import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { RotateCcw } from 'lucide-react';

interface ResultModalProps {
    isOpen: boolean;
    wpm: number;
    accuracy: number;
    onRestart: () => void;
    history?: { index: number; wpm: number }[]; // Sample data for graph
}

// Mock data generator if history is missing for now
const generateMockData = (finalWpm: number) => {
    return Array.from({ length: 10 }).map((_, i) => ({
        index: i,
        wpm: Math.max(0, finalWpm + (Math.random() * 20 - 10))
    }));
};

const ResultModal: React.FC<ResultModalProps> = ({ isOpen, wpm, accuracy, onRestart }) => {
  if (!isOpen) return null;

  const data = generateMockData(wpm);

  return (
    <AnimatePresence>
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        >
            <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-surface p-8 rounded-2xl shadow-2xl w-full max-w-xl border border-white/5"
            >
                <h2 className="text-3xl font-bold mb-6 text-primary">Session Report</h2>
                
                <div className="grid grid-cols-2 gap-8 mb-8">
                    <div className="bg-background/50 p-6 rounded-xl text-center">
                        <div className="text-sm text-subtext uppercase mb-2">WPM</div>
                        <div className="text-5xl font-bold text-white">{wpm}</div>
                    </div>
                    <div className="bg-background/50 p-6 rounded-xl text-center">
                        <div className="text-sm text-subtext uppercase mb-2">Accuracy</div>
                        <div className="text-5xl font-bold text-correct">{accuracy}%</div>
                    </div>
                </div>

                <div className="h-48 w-full mb-8">
                     <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <XAxis dataKey="index" hide />
                            <YAxis hide domain={['dataMin - 10', 'dataMax + 10']} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#1e1e2e', border: 'none', borderRadius: '8px' }}
                                itemStyle={{ color: '#cba6f7' }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="wpm" 
                                stroke="#cba6f7" 
                                strokeWidth={3}
                                dot={{ fill: '#cba6f7', r: 4 }}
                                activeDot={{ r: 6 }}
                            />
                        </LineChart>
                     </ResponsiveContainer>
                </div>

                <div className="flex justify-center">
                    <button 
                        onClick={onRestart}
                        className="flex items-center gap-2 px-8 py-3 bg-primary text-background font-bold rounded-lg hover:bg-primary/90 transition-transform active:scale-95"
                    >
                        <RotateCcw size={20} />
                        Restart
                    </button>
                </div>
            </motion.div>
        </motion.div>
    </AnimatePresence>
  );
};

export default ResultModal;
