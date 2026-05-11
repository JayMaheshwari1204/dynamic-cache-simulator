import React, { useState, useEffect, useCallback } from 'react';
import MemoryMap from './components/MemoryMap';
import Metrics from './components/Metrics';
import LiveLogs from './components/LiveLogs';
import Controls from './components/Controls';
import LinkedListVisualizer from './components/LinkedListVisualizer';
import QueueVisualizer from './components/QueueVisualizer';
import LFUVisualizer from './components/LFUVisualizer';
import { Layers, Settings, RefreshCw } from 'lucide-react';

function App() {
  const [cacheState, setCacheState] = useState([]);
  const [stats, setStats] = useState({ hits: 0, misses: 0, cacheLatency: 0, dbLatency: 0 });
  const [latencyHistory, setLatencyHistory] = useState(Array.from({length: 40}, (_, i) => ({ id: i, db: 0, cache: 0 })));
  const [logs, setLogs] = useState([]);
  
  const [config, setConfig] = useState({ capacity: 100, strategy: 'LRU', ttl: 60 });
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationRate, setSimulationRate] = useState(10); // req/s
  const [dbLagEnabled, setDbLagEnabled] = useState(true);

  const fetchState = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/cache/state');
      const data = await res.json();
      if (data.status === 'ok') {
        setCacheState(data.state);
      }
    } catch (error) {
      console.error("Could not fetch state", error);
    }
  };

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 500); // Faster refresh for visualizer
    return () => clearInterval(interval);
  }, []);

  // Sync config to backend
  useEffect(() => {
    fetch('http://localhost:3000/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        capacity: config.capacity, 
        strategy: config.strategy, 
        ttl: config.ttl,
        dbLag: dbLagEnabled ? 500 : 0
      })
    }).catch(console.error);
  }, [config, dbLagEnabled]);

  const addLog = useCallback((message, source, latency) => {
    const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, { message, source, latency, time }].slice(-50));
  }, []);

  const handleGet = useCallback(async (key) => {
    try {
      const res = await fetch(`http://localhost:3000/api/data/${key}`);
      const data = await res.json();
      
      if (data.source === 'Cache') {
        setStats(prev => ({ 
          ...prev, 
          hits: prev.hits + 1, 
          cacheLatency: Math.round((prev.cacheLatency * prev.hits + data.latency) / (prev.hits + 1)) 
        }));
        setLatencyHistory(prev => [...prev.slice(1), { id: Date.now(), cache: data.latency, db: 0 }]);
      } else if (data.source === 'Database') {
        setStats(prev => ({ 
          ...prev, 
          misses: prev.misses + 1,
          dbLatency: Math.round((prev.dbLatency * prev.misses + data.latency) / (prev.misses + 1)) 
        }));
        setLatencyHistory(prev => [...prev.slice(1), { id: Date.now(), cache: 0, db: data.latency }]);
      }

      addLog(`USER_${key.split('_')[1] || key}`, data.source, data.latency);
    } catch (error) {
      console.error(error);
    }
  }, [addLog]);

  const triggerRandomRequest = useCallback(() => {
    // Zipf-like distribution: mostly request same few keys, sometimes random
    const isHotKey = Math.random() > 0.3;
    const keyId = isHotKey ? Math.floor(Math.random() * 20) : Math.floor(Math.random() * 200);
    handleGet(`user_${keyId}`);
  }, [handleGet]);

  // Burst Traffic Simulator
  useEffect(() => {
    let interval;
    if (isSimulating) {
      interval = setInterval(() => {
        triggerRandomRequest();
      }, 1000 / simulationRate); 
    }
    return () => clearInterval(interval);
  }, [isSimulating, simulationRate, triggerRandomRequest]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-4 font-sans">
      
      {/* Header */}
      <header className="flex items-center justify-between pb-4 border-b border-surface-hover mb-6">
        <div className="flex items-center gap-4">
          {/* Styled Logo Box */}
          <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-[#06b6d4]/20 to-primary/10 border border-[#06b6d4]/40 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <Layers className="w-7 h-7 text-[#06b6d4] z-10" />
            <div className="absolute inset-0 bg-[#06b6d4] blur-[15px] opacity-30 rounded-xl"></div>
          </div>
          
          {/* Stylized Title */}
          <div className="flex flex-col">
            <h1 className="text-2xl font-black tracking-widest bg-gradient-to-r from-white to-[#06b6d4] bg-clip-text text-transparent uppercase leading-none">
              Dynamic Cache
            </h1>
            <span className="text-[10px] font-bold text-[#06b6d4] tracking-[0.35em] uppercase mt-1 ml-0.5 opacity-80">
              Simulator Engine
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm font-semibold text-slate-400">
          <span 
            onClick={() => alert("Settings are located in the 'Configuration' panel on the right side of your screen!")}
            className="flex items-center gap-2 hover:text-white cursor-pointer"
          >
            <Settings className="w-4 h-4"/> Settings
          </span>
          <span 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 hover:text-white cursor-pointer"
          >
            <RefreshCw className="w-4 h-4"/> Refresh
          </span>
        </div>
      </header>

      {/* Visualizers (Top Full Width Section) */}
      {config.capacity <= 10 && (
        <div className="max-w-[1600px] mx-auto mb-6">
          {config.strategy === 'FIFO' ? (
            <QueueVisualizer cacheState={cacheState} />
          ) : config.strategy === 'LFU' ? (
            <LFUVisualizer cacheState={cacheState} />
          ) : (
            <LinkedListVisualizer cacheState={cacheState} />
          )}
        </div>
      )}

      {/* 3-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-[1600px] mx-auto pb-12">
        
        {/* Left Column: Memory Map (Takes up 5 cols) */}
        <div className="lg:col-span-5 h-full">
          <MemoryMap cacheState={cacheState} capacity={config.capacity} />
        </div>

        {/* Middle Column: Analytics & Logs (Takes up 4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6 h-full">
          <Metrics stats={stats} latencyHistory={latencyHistory} />
          <LiveLogs logs={logs} />
        </div>

        {/* Right Column: Controls (Takes up 3 cols) */}
        <div className="lg:col-span-3 h-full flex flex-col gap-6">
          <Controls 
            config={config} 
            setConfig={setConfig} 
            isSimulating={isSimulating}
            setIsSimulating={setIsSimulating}
            simulationRate={simulationRate}
            setSimulationRate={setSimulationRate}
            dbLagEnabled={dbLagEnabled}
            setDbLagEnabled={setDbLagEnabled}
            onManualRequest={triggerRandomRequest}
          />
        </div>

      </div>

    </div>
  );
}

export default App;
