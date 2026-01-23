
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LogConsole from './components/LogConsole';
import ConfigEditor from './components/ConfigEditor';
import MetricsChart from './components/MetricsChart';
import MemoryInspector from './views/MemoryInspector';
import ChatInterface from './views/ChatInterface';
import SettingsView from './views/SettingsView';
import AutoTrainView from './views/AutoTrainView';
import MediaGallery from './views/MediaGallery';
import AgentOmnibar from './components/AgentOmnibar';
import CommandPalette from './components/CommandPalette';
import ToastSystem from './components/ToastSystem';
import { View, TrainingConfig, LogMessage, MetricPoint, ExperienceItem, SystemStatus, AppSettings, Toast } from './types';
import { Play, Square, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { generateMockLog, generateMockMetrics, MOCK_EXPERIENCE } from './services/mockService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [metrics, setMetrics] = useState<MetricPoint[]>([]);
  const [experience, setExperience] = useState<ExperienceItem[]>(MOCK_EXPERIENCE);
  
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const [status, setStatus] = useState<SystemStatus>({
    training_active: false,
    env_service: 'online',
    reme_service: 'online',
    backend_connection: false,
  });

  const [appSettings, setAppSettings] = useState<AppSettings>({
      provider: 'LM Studio',
      baseUrl: 'http://localhost:1234/v1',
      apiKey: '',
      modelId: '',
      contextWindow: 4096,
      temperature: 0.7,
      theme: 'default',
      soundEffects: true,
      streamResponse: true,
      autoScroll: true,
      logRetention: 1000,
      analyticsEnabled: false
  });

  const [config, setConfig] = useState<TrainingConfig>( {
    model_name: 'Qwen2.5-7B-Instruct',
    environment: 'AppWorld',
    api_key: '',
    llm_provider: 'OpenAI',
    learning_rate: 0.0001,
    batch_size: 32,
    epochs: 10,
    mode: 'Full AgentEvolver',
    use_reme: true,
    evolution_strategy: 'genetic',
    population_size: 10,
    generations: 5,
    mutation_rate: 0.1,
    crossover_rate: 0.5,
    external_api_url: '',
    external_api_token: '',
    output_dir: './checkpoints/default'
  });

  const [useSimulation, setUseSimulation] = useState(false);
  const [isLogPaused, setIsLogPaused] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);

  // Initial Config Load & Health Check
  useEffect(() => {
      const initSystem = async () => {
          try {
              // 1. Fetch Config
              const res = await fetch('/api/config');
              if (res.ok) {
                  const savedConfig = await res.json();
                  setConfig(savedConfig);
                  setStatus(prev => ({ ...prev, backend_connection: true }));
              } else {
                  throw new Error("API not reachable");
              }

              // 2. Connect WebSocket
              const socket = new WebSocket(`ws://${window.location.host}/ws/logs`);
              socket.onopen = () => console.log("WebSocket connected");
              socket.onmessage = (event) => {
                  const log = JSON.parse(event.data);
                  setLogs(prev => [...prev.slice(-99), log]);
                  
                  // Also parse for metrics if standard format
                  if (log.message.includes('[METRIC]')) {
                      // Simple parse logic for mock metrics sent from server
                      // format: [METRIC] step=10 reward=0.5 success=0.1
                      const parts = log.message.split(' ');
                      const step = parseInt(parts[1]?.split('=')[1] || '0');
                      const reward = parseFloat(parts[2]?.split('=')[1] || '0');
                      const success = parseFloat(parts[3]?.split('=')[1] || '0');
                      if (step > 0) {
                          setMetrics(prev => [...prev.slice(-49), { step, reward, success_rate: success, loss: 0 }]);
                      }
                  }
              };
              socket.onerror = () => {
                  console.log("WebSocket error");
                  setStatus(prev => ({ ...prev, backend_connection: false }));
                  setUseSimulation(true);
              };
              setWs(socket);

          } catch (e) {
              console.log("Backend offline, switching to simulation.");
              setStatus(prev => ({ ...prev, backend_connection: false }));
              setUseSimulation(true);
          }
      };

      initSystem();
      return () => {
          if (ws) ws.close();
      };
  }, []);

  const addToast = (title: string, description?: string, type: 'success'|'info'|'warning'|'error' = 'info') => {
      const id = Date.now().toString();
      setToasts(prev => [...prev, { id, title, description, type }]);
  };

  const removeToast = (id: string) => {
      setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Simulation Loop (Fallback)
  useEffect(() => {
    let interval: any;
    if (status.training_active && useSimulation) {
      let step = metrics.length > 0 ? metrics[metrics.length - 1].step : 0;
      
      interval = setInterval(() => {
        step += 1;
        const newMetric = generateMockMetrics(step);
        setMetrics(prev => [...prev.slice(-49), newMetric]);
        const newLog = generateMockLog(step);
        setLogs(prev => [...prev.slice(-99), newLog]);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status.training_active, useSimulation, metrics]);

  // Command Palette Listener
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCmdOpen((open) => !open);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  const handleLaunch = async (overrideEnv?: string) => {
    setStatus(prev => ({ ...prev, training_active: true }));
    addToast('Training Started', `Pipeline launched for ${config.model_name}`, 'success');
    
    if (status.backend_connection && !useSimulation) {
        try {
            await fetch('/api/start', { method: 'POST' });
        } catch (e) {
            addToast('Error', 'Failed to start backend process', 'error');
        }
    }
  };

  const handleStop = async () => {
    setStatus(prev => ({ ...prev, training_active: false }));
    addToast('Training Stopped', 'Process interrupted by user.', 'warning');
    
    if (status.backend_connection && !useSimulation) {
        await fetch('/api/stop', { method: 'POST' });
    }
  };

  const handleClearLogs = () => {
      setLogs([]);
      addToast('Logs Cleared', '', 'info');
  };

  const handleUpdateConfig = async (updates: Partial<TrainingConfig>) => {
      const newConfig = { ...config, ...updates };
      setConfig(newConfig);
      
      if (status.backend_connection) {
          try {
              await fetch('/api/config', {
                  method: 'POST',
                  headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify(newConfig)
              });
              addToast('Configuration Saved', 'Persisted to Database', 'success');
          } catch (e) {
              addToast('Save Failed', 'Could not sync with backend', 'error');
          }
      } else {
          addToast('Configuration Updated', 'Local only (Simulation Mode)', 'success');
      }
  };

  const handleRewardSignal = (val: number) => {
      if (val === 0) return;
      setLogs(prev => [...prev, {
          id: crypto.randomUUID(),
          timestamp: new Date().toLocaleTimeString(),
          level: 'HUMAN_FEEDBACK',
          message: `Reward Overridden: ${val > 0 ? '+' : ''}${val}`
      }]);
      addToast('Reward Signal Sent', `Manually adjusted environment reward by ${val}`, val > 0 ? 'success' : 'error');
      
      if (status.backend_connection) {
           fetch('/agent/feedback', {
               method: 'POST',
               headers: {'Content-Type': 'application/json'},
               body: JSON.stringify({ prompt: "manual_override", action: "N/A", rating: val })
           });
      }
  };

  const handleLaunchAutoTrain = async (autoConfig: any) => {
      setStatus(prev => ({ ...prev, training_active: true }));
      addToast('AutoTrain Job Started', `Task: ${autoConfig.taskType}`, 'success');
      setCurrentView('logs');

      if (status.backend_connection && !useSimulation) {
          try {
              await fetch('/api/autotrain/start', {
                  method: 'POST',
                  headers: {'Content-Type': 'application/json'},
                  body: JSON.stringify(autoConfig)
              });
          } catch (e) {
              addToast('Error', 'Failed to start AutoTrain', 'error');
          }
      } else {
          // Add initial log for simulation
          setLogs(prev => [...prev, {
              id: crypto.randomUUID(),
              timestamp: new Date().toLocaleTimeString(),
              level: 'INFO',
              message: `[AutoTrain] Starting pipeline for ${autoConfig.baseModel}...`
          }]);
      }
  };

  const handleCommandAction = (action: string) => {
      switch(action) {
          case 'start_training': handleLaunch(); break;
          case 'stop_training': handleStop(); break;
          case 'clear_logs': handleClearLogs(); break;
      }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 font-sans overflow-hidden">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      
      <main className="flex-1 flex flex-col h-full relative">
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center justify-between px-6 z-10">
            <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold text-white capitalize">{currentView === 'media' ? 'Media Gallery' : currentView === 'memory' ? 'Memory' : currentView === 'chat' ? 'Chat & Tools' : currentView === 'autotrain' ? 'AutoTrain' : currentView}</h2>
                <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 bg-slate-900 border border-slate-800 px-2 py-1 rounded-md">
                    <span className="font-mono">⌘K</span>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
               <button 
                 onClick={() => setUseSimulation(!useSimulation)}
                 className="text-xs text-slate-500 hover:text-slate-300 underline decoration-dashed"
               >
                 {useSimulation ? 'Running Simulation' : 'Connected to Backend'}
               </button>

               <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${
                   status.backend_connection && !useSimulation ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border-red-500/20 text-red-500'
               }`}>
                  {status.backend_connection && !useSimulation ? <Wifi size={14} /> : <WifiOff size={14} />}
                  {status.backend_connection && !useSimulation ? 'Online' : 'Offline'}
               </div>

               <div className="h-8 w-px bg-slate-700 mx-2"></div>
               
               {!status.training_active ? (
                   <button 
                     onClick={() => handleLaunch()}
                     className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-5 py-2 rounded-lg font-medium shadow-lg shadow-violet-500/25 transition-all active:scale-95"
                   >
                     <Play size={16} fill="currentColor" />
                     Launch Experiment
                   </button>
               ) : (
                   <button 
                     onClick={handleStop}
                     className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/50 px-5 py-2 rounded-lg font-medium transition-all active:scale-95"
                   >
                     <Square size={16} fill="currentColor" />
                     Stop Training
                   </button>
               )}
            </div>
        </header>

        <div className="flex-1 overflow-auto p-6 relative">
          
          {currentView === 'dashboard' && (
            <div className="grid grid-cols-12 gap-6 h-full">
              <div className="col-span-12 grid grid-cols-3 gap-6 h-fit">
                 <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg">
                    <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">Best Reward (Avg)</p>
                    <p className="text-3xl font-mono text-white mt-1">
                        {metrics.length > 0 ? Math.max(...metrics.map(m => m.reward)).toFixed(4) : '0.0000'}
                    </p>
                 </div>
                 <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg">
                    <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">Current Success Rate</p>
                    <p className="text-3xl font-mono text-emerald-400 mt-1">
                        {metrics.length > 0 ? (metrics[metrics.length - 1].success_rate * 100).toFixed(1) : '0.0'}%
                    </p>
                 </div>
                 <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-lg">
                    <p className="text-slate-500 text-xs uppercase font-bold tracking-wider">Total Steps</p>
                    <p className="text-3xl font-mono text-violet-400 mt-1">
                        {metrics.length > 0 ? metrics[metrics.length - 1].step : 0}
                    </p>
                 </div>
              </div>

              <div className="col-span-8">
                  <MetricsChart data={metrics} />
              </div>

              <div className="col-span-4 h-[350px]">
                 <LogConsole logs={logs} isPaused={isLogPaused} onTogglePause={() => setIsLogPaused(!isLogPaused)} onClear={handleClearLogs} onRewardSignal={handleRewardSignal} />
              </div>

              <div className="col-span-12">
                 <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                    <h3 className="text-slate-200 font-semibold mb-4">Active Configuration Summary</h3>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                        <div className="bg-black/20 p-3 rounded border border-slate-800">
                            <span className="text-slate-500 block text-xs">Model</span>
                            <span className="text-slate-200 font-mono truncate">{config.model_name}</span>
                        </div>
                        <div className="bg-black/20 p-3 rounded border border-slate-800">
                            <span className="text-slate-500 block text-xs">Environment</span>
                            <span className="text-emerald-400 font-mono truncate">{config.environment}</span>
                        </div>
                        <div className="bg-black/20 p-3 rounded border border-slate-800">
                            <span className="text-slate-500 block text-xs">Output Dir</span>
                            <span className="text-slate-200 font-mono truncate" title={config.output_dir}>{config.output_dir}</span>
                        </div>
                        <div className="bg-black/20 p-3 rounded border border-slate-800">
                            <span className="text-slate-500 block text-xs">ReMe Memory</span>
                            <span className={`font-mono ${config.use_reme ? 'text-blue-400' : 'text-slate-600'}`}>
                                {config.use_reme ? 'ENABLED' : 'DISABLED'}
                            </span>
                        </div>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {currentView === 'config' && (
             <ConfigEditor config={config} onSave={handleUpdateConfig} />
          )}

          {currentView === 'autotrain' && (
              <AutoTrainView 
                onLaunchAutoTrain={handleLaunchAutoTrain} 
                appSettings={appSettings}
              />
          )}

           {currentView === 'chat' && (
             <ChatInterface 
                config={config} 
                appSettings={appSettings}
                onLaunchTraining={handleLaunch} 
                onUpdateConfig={handleUpdateConfig}
             />
          )}

          {currentView === 'media' && (
             <MediaGallery />
          )}

          {currentView === 'settings' && (
             <SettingsView 
                settings={appSettings} 
                onSave={(s) => { setAppSettings(s); addToast('Settings Saved', '', 'success'); }}
             />
          )}

          {currentView === 'logs' && (
             <div className="h-full">
                <LogConsole logs={logs} isPaused={isLogPaused} onTogglePause={() => setIsLogPaused(!isLogPaused)} onClear={handleClearLogs} onRewardSignal={handleRewardSignal} />
             </div>
          )}

          {currentView === 'memory' && (
             <MemoryInspector items={experience} />
          )}

        </div>
      </main>

      <AgentOmnibar 
          currentView={currentView}
          activeConfig={config}
          systemStatus={status}
          onNavigate={setCurrentView}
          onUpdateConfig={handleUpdateConfig}
          onStartTraining={() => handleLaunch()}
          onStopTraining={handleStop}
      />

      <CommandPalette 
          isOpen={isCmdOpen}
          onClose={() => setIsCmdOpen(false)}
          onNavigate={(view) => { setCurrentView(view); }}
          onAction={handleCommandAction}
      />

      <ToastSystem toasts={toasts} removeToast={removeToast} />
    </div>
  );
};

export default App;
