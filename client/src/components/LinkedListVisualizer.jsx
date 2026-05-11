import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft } from 'lucide-react';

const LinkedListVisualizer = ({ cacheState }) => {
  // Parse cache state array
  const nodes = cacheState.map((item, index) => {
    const [key, value] = item.split(':');
    return { id: key, key, value, index };
  });

  return (
    <div className="glass-panel p-6 rounded-2xl w-full flex flex-col overflow-x-auto overflow-y-hidden border border-primary/20 bg-surface/40">
      <h3 className="text-sm font-bold uppercase tracking-wider text-primary mb-4 flex items-center gap-2">
        Live Doubly Linked List Structure
      </h3>
      
      <div className="flex items-center min-w-max pb-4 px-2 pt-6">
        
        {nodes.length === 0 ? (
          <div className="text-slate-500 italic text-sm">Cache is completely empty.</div>
        ) : (
          <>
            <span className="text-xs font-bold text-success bg-success/10 px-2 py-1 rounded border border-success/30 mr-4 whitespace-nowrap">
              [HEAD] <br/> <span className="text-[9px] font-normal opacity-80">(Most Recent)</span>
            </span>

            <AnimatePresence mode="popLayout">
              {nodes.map((node, i) => (
                <motion.div
                  key={node.id}
                  layout
                  initial={{ opacity: 0, y: 50, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5, y: -50, backgroundColor: '#ef4444' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="flex items-center"
                >
                  {/* Node Block */}
                  <div className={`relative flex flex-col items-center justify-center border-2 rounded-xl p-3 w-28 bg-surface-hover shadow-lg
                    ${i === 0 ? 'border-success shadow-[0_0_15px_rgba(34,197,94,0.3)]' : 'border-primary-dark'}
                    ${i === nodes.length - 1 && nodes.length > 1 ? 'border-warning' : ''}
                  `}>
                    <span className="text-xs font-bold text-white mb-1 truncate w-full text-center">
                      {node.key.split('_')[1] ? `User ${node.key.split('_')[1]}` : node.key}
                    </span>
                    <div className="flex gap-2 w-full text-[9px] font-mono mt-2 pt-2 border-t border-surface">
                       <div className="flex-1 text-center bg-surface px-1 py-0.5 rounded text-slate-400">Prev</div>
                       <div className="flex-1 text-center bg-surface px-1 py-0.5 rounded text-slate-400">Next</div>
                    </div>
                  </div>

                  {/* Connecting Arrows */}
                  {i < nodes.length - 1 && (
                    <div className="flex flex-col justify-center items-center px-2 w-16 relative gap-1">
                       <ArrowRight className="w-5 h-5 text-slate-400 absolute -top-3" strokeWidth={3} />
                       <ArrowLeft className="w-5 h-5 text-slate-500 absolute top-1" strokeWidth={2} />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            <span className="text-xs font-bold text-warning bg-warning/10 px-2 py-1 rounded border border-warning/30 ml-4 whitespace-nowrap">
              [TAIL] <br/> <span className="text-[9px] font-normal opacity-80">(Eviction Target)</span>
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export default LinkedListVisualizer;
