import React from 'react';
import { Settings, RefreshCw, Server, Zap, ZapOff, Hand } from 'lucide-react';

const Controls = ({ config, setConfig, isSimulating, setIsSimulating, simulationRate, setSimulationRate, dbLagEnabled, setDbLagEnabled, onManualRequest }) => {
  const handleStrategyChange = (e) => setConfig({ ...config, strategy: e.target.value });
  const handleCapacityChange = (e) => setConfig({ ...config, capacity: parseInt(e.target.value) });
  const handleTtlChange = (e) => setConfig({ ...config, ttl: parseInt(e.target.value) });

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold mb-4 uppercase tracking-wider text-slate-300">Configuration</h3>
        
        <div className="flex flex-col gap-5">
          <div>
            <label className="text-xs font-semibold text-slate-400 mb-2 block uppercase tracking-wider">Eviction Strategy</label>
            <select 
              value={config.strategy} 
              onChange={handleStrategyChange}
              className="w-full bg-surface border border-surface-hover rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary transition-colors"
            >
              <option value="LRU">LRU (Least Recently Used)</option>
              <option value="LFU">LFU (Least Frequently Used)</option>
              <option value="FIFO">FIFO (First In First Out)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cache Capacity</label>
              <span className="text-sm font-mono text-primary">{config.capacity} Keys</span>
            </div>
            <input 
              type="range" 
              min="2" 
              max="100" 
              step="1"
              value={config.capacity} 
              onChange={handleCapacityChange}
              className="w-full accent-primary h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>2</span>
              <span>50</span>
              <span>100</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Default TTL</label>
              <span className="text-sm font-mono text-primary">{config.ttl} Sec</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="60" 
              step="10"
              value={config.ttl} 
              onChange={handleTtlChange}
              className="w-full accent-primary h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer"
            />
             <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>0 (Never)</span>
              <span>30</span>
              <span>60</span>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="text-lg font-bold mb-4 uppercase tracking-wider text-slate-300">Simulation Tools</h3>
        
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-semibold flex items-center gap-2">
                <Zap className="w-4 h-4 text-warning" /> Simulate Burst Traffic
              </span>
            </div>
            <button 
              onClick={() => setIsSimulating(!isSimulating)}
              className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${isSimulating ? 'bg-primary' : 'bg-surface-hover'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${isSimulating ? 'right-1' : 'left-1'}`} />
            </button>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Simulation Rate</label>
              <span className="text-sm font-mono text-warning">{simulationRate} req/s</span>
            </div>
            <input 
              type="range" 
              min="1" 
              max="50" 
              step="1"
              value={simulationRate} 
              onChange={(e) => setSimulationRate(parseInt(e.target.value))}
              disabled={!isSimulating}
              className={`w-full accent-warning h-2 bg-surface-hover rounded-lg appearance-none ${isSimulating ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>1</span>
              <span>25</span>
              <span>50</span>
            </div>
          </div>

          <hr className="border-surface-hover" />

          <button 
            onClick={onManualRequest}
            className="w-full py-3 bg-surface hover:bg-surface-hover border border-surface-hover hover:border-primary transition-all rounded-lg text-sm font-bold flex items-center justify-center gap-2"
          >
            <Hand className="w-4 h-4 text-primary" /> Send 1 Random Request
          </button>

          <hr className="border-surface-hover" />

          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-semibold flex items-center gap-2">
                <Server className="w-4 h-4 text-danger" /> Add Artificial DB Lag
              </span>
              <span className="text-xs text-slate-400">(500ms delay)</span>
            </div>
            <button 
              onClick={() => setDbLagEnabled(!dbLagEnabled)}
              className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${dbLagEnabled ? 'bg-danger' : 'bg-surface-hover'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${dbLagEnabled ? 'right-1' : 'left-1'}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Controls;
