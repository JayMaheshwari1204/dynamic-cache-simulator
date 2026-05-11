import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const QueueVisualizer = ({ cacheState }) => {
  // Parse cache state array
  const nodes = cacheState.map((item, index) => {
    const [key, value] = item.split(':');
    return { id: key, key, value, index };
  });

  return (
    <div className="glass-panel p-6 rounded-2xl w-full flex flex-col overflow-x-auto overflow-y-hidden border border-[#06b6d4]/20 bg-surface/40">
      <h3 className="text-sm font-bold uppercase tracking-wider text-[#06b6d4] mb-4 flex items-center gap-2">
        Live Queue Structure (FIFO)
      </h3>
      
      <div className="flex items-center min-w-max pb-4 px-2 pt-6">
        
        {nodes.length === 0 ? (
          <div className="text-slate-500 italic text-sm">Queue is completely empty.</div>
        ) : (
          <>
            <span className="text-xs font-bold text-success bg-success/10 px-2 py-1 rounded border border-success/30 mr-4 whitespace-nowrap">
              [REAR / IN] <br/> <span className="text-[9px] font-normal opacity-80">(Newest Insertion)</span>
            </span>

            <AnimatePresence mode="popLayout">
              {nodes.map((node, i) => (
                <motion.div
                  key={node.id}
                  layout
                  initial={{ opacity: 0, x: -50, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5, y: -50, backgroundColor: '#ef4444' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="flex items-center"
                >
                  {/* Queue Node Block */}
                  <div className={`relative flex flex-col items-center justify-center border-2 rounded-xl p-3 w-28 bg-surface-hover shadow-lg
                    ${i === 0 ? 'border-success shadow-[0_0_15px_rgba(34,197,94,0.3)]' : 'border-[#06b6d4]'}
                    ${i === nodes.length - 1 && nodes.length > 1 ? 'border-warning' : ''}
                  `}>
                    <span className="text-xs font-bold text-white truncate w-full text-center">
                      {node.key.split('_')[1] ? `User ${node.key.split('_')[1]}` : node.key}
                    </span>
                  </div>

                  {/* Unidirectional Arrow */}
                  {i < nodes.length - 1 && (
                    <div className="flex flex-col justify-center items-center px-3 w-16 relative gap-1">
                       <ArrowRight className="w-6 h-6 text-slate-400" strokeWidth={3} />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            <span className="text-xs font-bold text-warning bg-warning/10 px-2 py-1 rounded border border-warning/30 ml-4 whitespace-nowrap">
              [FRONT / OUT] <br/> <span className="text-[9px] font-normal opacity-80">(Next to Evict)</span>
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export default QueueVisualizer;
