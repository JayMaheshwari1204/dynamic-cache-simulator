import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const Metrics = ({ stats, latencyHistory }) => {
  const hitRatio = stats.hits + stats.misses > 0 
    ? Math.round((stats.hits / (stats.hits + stats.misses)) * 100) 
    : 0;

  // Calculate circumference for the SVG circle (Gauge)
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (hitRatio / 100) * circumference;

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col gap-6">
      <h3 className="text-lg font-bold uppercase tracking-wider text-slate-300">Cache Performance Analytics</h3>
      
      <div className="flex flex-col md:flex-row gap-8 items-center h-48">
        
        {/* Gauge Chart */}
        <div className="flex flex-col items-center justify-center flex-1 w-full relative">
          <span className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">Cache Hit Ratio</span>
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-surface-hover"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-success transition-all duration-1000 ease-out drop-shadow-[0_0_10px_rgba(34,197,94,0.5)]"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold">{hitRatio}%</span>
            </div>
          </div>
          <div className="flex gap-4 mt-2 text-xs font-semibold">
            <span className="text-success">● HIT: {stats.hits}</span>
            <span className="text-danger">● MISS: {stats.misses}</span>
          </div>
        </div>

        {/* Line Chart */}
        <div className="flex flex-col flex-1 w-full h-full">
          <span className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider text-center">Request Latency (ms)</span>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={latencyHistory} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="id" hide />
                <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                  labelStyle={{ display: 'none' }}
                />
                <Line type="monotone" dataKey="db" stroke="#ef4444" strokeWidth={2} dot={false} name="DB Request" />
                <Line type="monotone" dataKey="cache" stroke="#3b82f6" strokeWidth={2} dot={false} name="Cache Request" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-between mt-2 text-[10px] font-semibold text-slate-400 px-4">
             <span className="text-danger flex items-center gap-1"><div className="w-2 h-0.5 bg-danger"></div> DB (avg. {stats.dbLatency}ms)</span>
             <span className="text-primary flex items-center gap-1"><div className="w-2 h-0.5 bg-primary"></div> Cache (avg. {stats.cacheLatency}ms)</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Metrics;
