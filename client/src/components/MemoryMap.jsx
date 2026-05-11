import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MemoryMap = ({ cacheState, capacity }) => {
  // We want to render up to 100 slots in a 10x10 grid visually
  const maxVisualSlots = 100;
  const slots = Array.from({ length: maxVisualSlots }, (_, i) => {
    if (i >= capacity) return { id: i, state: 'disabled' }; // Capacity reduced
    
    if (i < cacheState.length) {
      const [key, value] = cacheState[i].split(':');
      return { id: i, key, value, state: 'active' };
    }
    return { id: i, state: 'empty' };
  });

  return (
    <div className="glass-panel p-6 rounded-2xl w-full flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-bold uppercase tracking-wider text-slate-300">Memory Allocation Map</h2>
      </div>

      <div className="flex-1 flex flex-col justify-between overflow-hidden">
        <div className="grid grid-cols-10 gap-1 flex-1 place-content-start overflow-y-auto pr-2 pb-2 scrollbar-thin scrollbar-thumb-surface-hover scrollbar-track-transparent">
          <AnimatePresence>
            {slots.map((slot, index) => {
              if (slot.state === 'disabled') return null;

              let bgColor = 'bg-surface-hover/50';
              let borderColor = 'border-surface/50';
              let glow = '';

              if (slot.state === 'active') {
                if (index === 0) {
                  bgColor = 'bg-[#06b6d4]'; // Neon Cyan
                  glow = 'shadow-[0_0_15px_rgba(6,182,212,0.6)] z-10';
                  borderColor = 'border-[#22d3ee]';
                } else if (index > capacity - 3 && capacity >= 5) {
                  // Last few are 'expiring'
                  bgColor = 'bg-warning/80';
                  borderColor = 'border-warning';
                } else {
                  bgColor = 'bg-primary';
                  borderColor = 'border-primary-dark';
                }
              }

              return (
                <motion.div
                  key={slot.state === 'empty' ? `empty-${index}` : slot.key}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5, backgroundColor: '#ef4444' }} // Eviction flash
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className={`aspect-square rounded-lg flex items-center justify-center border ${bgColor} ${borderColor} ${glow} overflow-hidden group relative cursor-default`}
                  title={slot.state === 'active' ? `${slot.key}: ${slot.value}` : 'Empty'}
                >
                  {slot.state === 'active' && (
                    <span className="text-[9px] font-bold text-white/90 truncate px-1">
                      {slot.key.split('_')[1] || slot.key}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Legend */}
        <div className="mt-6 flex items-center justify-between text-xs font-semibold text-slate-400">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-[#06b6d4] shadow-[0_0_8px_rgba(6,182,212,0.6)]"></div>
              <span>Active (Most Recent)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-warning/80"></div>
              <span>Expiring</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-danger"></div>
              <span>Evicted</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-48 relative">
             <span className="absolute -top-4 left-0">Most Recent</span>
             <div className="w-full h-1 bg-gradient-to-r from-[#06b6d4] to-transparent rounded-full"></div>
             <span className="absolute -top-4 right-0">Least Recent</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemoryMap;
