import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, AlertTriangle } from 'lucide-react';

const LFUVisualizer = ({ cacheState }) => {
  // Parse cache state array and sort by frequency descending
  const nodes = cacheState
    .map((item, index) => {
      // The new format is key:value:freq
      const [key, value, freqStr] = item.split(':');
      const freq = freqStr ? parseInt(freqStr, 10) : 1; 
      // Keep original index as a tie-breaker (simulates LRU tie-breaking logic)
      return { id: key, key, value, freq, index };
    })
    .sort((a, b) => {
      if (b.freq !== a.freq) {
        return b.freq - a.freq; // Highest freq first
      }
      return a.index - b.index; // If tie, preserve LRU order
    });

  return (
    <div className="glass-panel p-6 rounded-2xl w-full flex flex-col overflow-x-auto overflow-y-hidden border border-purple-500/20 bg-surface/40">
      <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400 mb-4 flex items-center gap-2">
        Live LFU Frequency Ranking
      </h3>
      
      <div className="flex items-center min-w-max pb-4 px-2 pt-6">
        
        {nodes.length === 0 ? (
          <div className="text-slate-500 italic text-sm">Cache is completely empty.</div>
        ) : (
          <>
            <span className="text-xs font-bold text-purple-400 bg-purple-500/10 px-2 py-1 rounded border border-purple-500/30 mr-4 whitespace-nowrap flex flex-col items-center gap-1">
              <Trophy className="w-4 h-4" />
              [MOST FREQUENT]
            </span>

            <AnimatePresence mode="popLayout">
              {nodes.map((node, i) => (
                <motion.div
                  key={node.id}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5, y: -50, backgroundColor: '#ef4444' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="flex items-center mr-3"
                >
                  {/* Frequency Ranked Node Block */}
                  <div className={`relative flex flex-col items-center justify-center border-2 rounded-xl p-3 w-28 shadow-lg transition-colors
                    ${i === 0 ? 'border-purple-500 bg-purple-900/40 shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 'border-surface-hover bg-surface'}
                    ${i === nodes.length - 1 && nodes.length > 1 ? 'border-danger/60 bg-danger/10' : ''}
                  `}>
                    <span className="text-xs font-bold text-white truncate w-full text-center">
                      {node.key.split('_')[1] ? `User ${node.key.split('_')[1]}` : node.key}
                    </span>
                    
                    {/* Frequency Badge */}
                    <div className="mt-2 w-full flex justify-center">
                      <span className="text-[10px] font-bold px-2 py-1 bg-surface-hover rounded-full text-purple-300 border border-purple-500/30">
                        Freq: {node.freq}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <span className="text-xs font-bold text-danger bg-danger/10 px-2 py-1 rounded border border-danger/30 ml-2 whitespace-nowrap flex flex-col items-center gap-1">
              <AlertTriangle className="w-4 h-4" />
              [EVICTION TARGET] <br/> <span className="text-[9px] font-normal opacity-80">(Least Frequent)</span>
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export default LFUVisualizer;
