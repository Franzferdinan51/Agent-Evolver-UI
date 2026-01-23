
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import LogConsole from './components/LogConsole';
import ConfigEditor from './components/ConfigEditor';
import MetricsChart from './components/MetricsChart';
import MemoryInspector from './views/MemoryInspector';
import ChatInterface from './views/ChatInterface';
import SettingsView from './views/SettingsView';
import AutoTrainView from './views/AutoTrainView';
import MediaGallery from './views/MediaGallery'; // New View
import AgentOmnibar from './components/AgentOmnibar';
import CommandPalette from './components/CommandPalette'; // New Component
import ToastSystem from './components/ToastSystem'; // New Component
import { View, TrainingConfig, LogMessage, MetricPoint, ExperienceItem, SystemStatus, AppSettings, Toast } from './types';
import { Play, Square, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { generateMockLog, generateMockMetrics, MOCK_EXPERIENCE } from './services/mockService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [metrics, setMetrics] = useState<MetricPoint[]>([]);
  const [experience, setExperience] = useState<ExperienceItem[]>(MOCK_EXPERIENCE);
  
  // Advanced UI State
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Status State
  const [status, setStatus] = useState<SystemStatus>({
    training_active: false,
    env_service: 'online',
    reme_service: 'online',
    backend_connection: false, // Default to false until we 'connect' or simulate
  });

  // Global App Settings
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

  // Config State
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

  const [useSimulation, setUseSimulation] = useState(true); // Default to true for demo
  const [isLogPaused, setIsLogPaused] = useState(false);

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

  const addToast = (title: string, description?: string, type: 'success'|'info'|'warning'|'error' = 'info') => {
      const id = Date.now().toString();
      setToasts(prev => [...prev, { id, title, description, type }]);
  };

  const removeToast = (id: string) => {
      setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Simulation Loop
  useEffect(() => {
    let interval: any;
    if (status.training_active && useSimulation) {
      let step = metrics.length > 0 ? metrics[metrics.length - 1].step : 0;
      
      interval = setInterval(() => {
        step += 1;
        // Add Metric
        const newMetric = generateMockMetrics(step);
        setMetrics(prev => [...prev.slice(-49), newMetric]); // Keep last 50

        // Add Log
        const newLog = generateMockLog(step);
        setLogs(prev => [...prev.slice(-99), newLog]); // Keep last 100

        // Randomly add experience (rarely)
        if (Math.random() > 0.95) {
             const newExp = MOCK_EXPERIENCE[Math.floor(Math.random() * MOCK_EXPERIENCE.length)];
             const uniqueExp = { ...newExp, id: `exp-${Date.now()}`, timestamp: new Date().toLocaleTimeString() };
             setExperience(prev => [uniqueExp, ...prev]);
        }

      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status.training_active, useSimulation, metrics]);

  const handleLaunch = (overrideEnv?: string) => {
    setStatus(prev => ({ ...prev, training_active: true }));
    addToast('Training Started', `Pipeline launched for ${config.model_name}`, 'success');
    
    const env = overrideEnv || config.environment;
    
    setLogs(prev => [...prev, {
      id: crypto.randomUUID(),
      timestamp: new Date().toLocaleTimeString(),
      level: 'INFO',
      message: `Starting ${config.mode} training pipeline with ${config.model_name} in ${env}...`
    }]);
  };

  const handleLaunchAutoTrain = (autoConfig: any) => {
      setStatus(prev => ({ ...prev, training_active: true }));
      setCurrentView('dashboard');
      addToast('AutoTrain Job Queued', 'Hyperparameter optimization initiated.', 'success');
      
      // ... log logic ...
      setLogs(prev => [...prev, {
        id: crypto.randomUUID(),
        timestamp: new Date().toLocaleTimeString(),
        level: 'INFO',
        message: `[AutoTrain] Initializing ${autoConfig.taskType.toUpperCase()} pipeline`
      }]);
  };

  const handleStop = () => {
    setStatus(prev => ({ ...prev, training_active: false }));
    addToast('Training Stopped', 'Process interrupted by user.', 'warning');
    setLogs(prev => [...prev, {
      id: crypto.randomUUID(),
      timestamp: new Date().toLocaleTimeString(),
      level: 'WARNING',
      message: 'Training interrupted by user.'
    }]);
  };

  const handleClearLogs = () => {
      setLogs([]);
      addToast('Logs Cleared', '', 'info');
  };

  const handleUpdateConfig = (updates: Partial<TrainingConfig>) => {
      setConfig(prev => ({ ...prev, ...updates }));
      addToast('Configuration Updated', '', 'success');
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
        {/* Header / Top Bar */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center justify-between px-6 z-10">
            <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold text-white capitalize">{currentView === 'media' ? 'Media Gallery' : currentView === 'memory' ? 'Memory' : currentView === 'chat' ? 'Chat & Tools' : currentView === 'autotrain' ? 'AutoTrain' : currentView}</h2>
                <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 bg-slate-900 border border-slate-800 px-2 py-1 rounded-md">
                    <span className="font-mono">⌘K</span>
                    <span>to search</span>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
               {/* Backend Status Mock Toggle */}
               <button 
                 onClick={() => setUseSimulation(!useSimulation)}
                 className="text-xs text-slate-500 hover:text-slate-300 underline decoration-dashed"
               >
                 {useSimulation ? 'Running Simulation' : 'Expect Real Backend'}
               </button>

               <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${
                   status.backend_connection || useSimulation ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500' : 'bg-red-500/10 border-red-500/20 text-red-500'
               }`}>
                  {status.backend_connection || useSimulation ? <Wifi size={14} /> : <WifiOff size={14} />}
                  {status.backend_connection || useSimulation ? 'Connected' : 'Disconnected'}
               </div>

                {/* Training Controls */}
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

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6 relative">
          
          {/* Dashboard View */}
          {currentView === 'dashboard' && (
            <div className="grid grid-cols-12 gap-6 h-full">
              {/* Top Stats Cards */}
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

              {/* Main Chart */}
              <div className="col-span-8">
                  <MetricsChart data={metrics} />
              </div>

              {/* Mini Log Preview */}
              <div className="col-span-4 h-[350px]">
                 <LogConsole logs={logs} isPaused={isLogPaused} onTogglePause={() => setIsLogPaused(!isLogPaused)} onClear={handleClearLogs} onRewardSignal={handleRewardSignal} />
              </div>

              {/* Recent Activity / Status */}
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

          {/* Config View */}
          {currentView === 'config' && (
             <ConfigEditor config={config} onSave={(newConfig) => { setConfig(newConfig); addToast('Config Saved', '', 'success'); }} />
          )}

          {/* AutoTrain View */}
          {currentView === 'autotrain' && (
              <AutoTrainView 
                onLaunchAutoTrain={handleLaunchAutoTrain} 
                appSettings={appSettings}
              />
          )}

           {/* Chat View */}
           {currentView === 'chat' && (
             <ChatInterface 
                config={config} 
                appSettings={appSettings}
                onLaunchTraining={handleLaunch} 
                onUpdateConfig={handleUpdateConfig}
             />
          )}

          {/* Media Gallery View (NEW) */}
          {currentView === 'media' && (
             <MediaGallery />
          )}

          {/* Settings View */}
          {currentView === 'settings' && (
             <SettingsView 
                settings={appSettings} 
                onSave={(s) => { setAppSettings(s); addToast('Settings Saved', '', 'success'); }}
             />
          )}

          {/* Logs View (Full Screen) */}
          {currentView === 'logs' && (
             <div className="h-full">
                <LogConsole logs={logs} isPaused={isLogPaused} onTogglePause={() => setIsLogPaused(!isLogPaused)} onClear={handleClearLogs} onRewardSignal={handleRewardSignal} />
             </div>
          )}

          {/* Memory View */}
          {currentView === 'memory' && (
             <MemoryInspector items={experience} />
          )}

        </div>
      </main>

      {/* GOD MODE AGENT OVERLAY */}
      <AgentOmnibar 
          currentView={currentView}
          activeConfig={config}
          systemStatus={status}
          onNavigate={setCurrentView}
          onUpdateConfig={handleUpdateConfig}
          onStartTraining={() => handleLaunch()}
          onStopTraining={handleStop}
      />

      {/* COMMAND PALETTE OVERLAY */}
      <CommandPalette 
          isOpen={isCmdOpen}
          onClose={() => setIsCmdOpen(false)}
          onNavigate={(view) => { setCurrentView(view); }}
          onAction={handleCommandAction}
      />

      {/* TOAST SYSTEM */}
      <ToastSystem toasts={toasts} removeToast={removeToast} />

      {/* Connection Warning Overlay (if not simulated and not connected) */}
      {!useSimulation && !status.backend_connection && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center">
              <AlertTriangle className="text-yellow-500 mb-4" size={48} />
              <h2 className="text-2xl font-bold text-white mb-2">Backend Disconnected</h2>
              <p className="text-slate-400 max-w-md">
                  Cannot connect to <code className="bg-slate-800 px-1 rounded">localhost:8000</code>. 
                  Ensure the FastAPI server is running via <br/> <code className="text-violet-400">uvicorn server:app --reload</code>
              </p>
              <button 
                onClick={() => setUseSimulation(true)}
                className="mt-6 px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
              >
                  Switch to Simulation Mode
              </button>
          </div>
      )}
    </div>
  );
};

export default App;
