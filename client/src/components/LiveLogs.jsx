import React, { useEffect, useRef } from 'react';

const LiveLogs = ({ logs }) => {
  const scrollRef = useRef(null);

  // Auto-scroll to bottom on new logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col h-64">
      <h3 className="text-lg font-bold mb-3 uppercase tracking-wider text-slate-300 px-2">Live Logs</h3>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto font-mono text-sm px-2 flex flex-col gap-1 scrollbar-thin scrollbar-thumb-surface-hover scrollbar-track-transparent"
      >
        {logs.length === 0 ? (
          <span className="text-slate-500">Waiting for activity...</span>
        ) : (
          logs.map((log, i) => {
            let colorClass = "text-slate-300";
            if (log.source === "Cache") colorClass = "text-success";
            else if (log.source === "Database") colorClass = "text-danger";
            else if (log.message.includes("EVICTION") || log.message.includes("EXPIRED")) colorClass = "text-warning";

            return (
              <div key={i} className="flex gap-3 py-1 border-b border-surface/50 last:border-0 hover:bg-surface/30 transition-colors">
                <span className="text-slate-500 flex-shrink-0">[{log.time}]</span>
                <span className={`flex-1 break-all ${colorClass}`}>
                  {log.source === 'Cache' ? '[CACHE HIT]' : log.source === 'Database' ? '[CACHE MISS]' : ''} 
                  {' '}{log.message} 
                  {log.latency > 0 ? ` (LATENCY: ${log.latency}ms)` : ''}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default LiveLogs;
