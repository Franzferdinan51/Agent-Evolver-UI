
import React, { useState, useMemo } from 'react';
import { ExperienceItem } from '../types';
import { Brain, CheckCircle2, XCircle, Search, Filter, Info, ChevronRight, Award, Clock, Tag, Database, ArrowRight, Zap } from 'lucide-react';

interface MemoryInspectorProps {
  items: ExperienceItem[];
}

// Tooltip Helper - Updated to use named groups to avoid parent interference
const Tooltip: React.FC<{ text: string }> = ({ text }) => (
  <div className="group/tooltip relative inline-block ml-1 align-middle">
    <Info size={12} className="text-slate-500 hover:text-violet-400 cursor-help transition-colors" />
    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover/tooltip:block w-56 bg-slate-800 border border-slate-700 text-slate-200 text-[10px] p-2.5 rounded-lg shadow-xl z-50 pointer-events-none backdrop-blur-md leading-relaxed text-center">
      {text}
      <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-700"></div>
    </div>
  </div>
);

const MemoryInspector: React.FC<MemoryInspectorProps> = ({ items }) => {
  const [search, setSearch] = useState('');
  const [filterOutcome, setFilterOutcome] = useState<'All' | 'Success' | 'Failure'>('All');
  const [filterEnv, setFilterEnv] = useState<string>('All');

  // Derive Environments
  const environments = useMemo(() => Array.from(new Set(items.map(i => i.environment).filter(Boolean))), [items]);

  // Filter Items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = item.task.toLowerCase().includes(search.toLowerCase()) || 
                            item.reflection.toLowerCase().includes(search.toLowerCase());
      const matchesOutcome = filterOutcome === 'All' || item.outcome === filterOutcome;
      const matchesEnv = filterEnv === 'All' || item.environment === filterEnv;
      return matchesSearch && matchesOutcome && matchesEnv;
    });
  }, [items, search, filterOutcome, filterEnv]);

  // Statistics
  const stats = useMemo(() => {
    const total = items.length;
    const success = items.filter(i => i.outcome === 'Success').length;
    const rate = total > 0 ? (success / total) * 100 : 0;
    const avgReward = total > 0 ? items.reduce((acc, curr) => acc + (curr.reward || 0), 0) / total : 0;
    return { total, success, rate, avgReward };
  }, [items]);

  return (
    <div className="space-y-6 h-full flex flex-col">
      
      {/* Header & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Brain className="text-violet-500" />
                ReMe Memory
            </h2>
            <p className="text-xs text-slate-400 mt-1">
                Reflexion Memory stores episodes where the agent self-corrected or succeeded, used to improve future prompts.
            </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
             <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-500">
                 <Database size={24} />
             </div>
             <div>
                 <p className="text-slate-500 text-xs font-bold uppercase tracking-wider flex items-center">
                    Total Trajectories
                    <Tooltip text="The total number of episode traces stored in the episodic memory buffer." />
                 </p>
                 <p className="text-2xl font-mono text-white">{stats.total}</p>
             </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
             <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
                 <Zap size={24} />
             </div>
             <div>
                 <p className="text-slate-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    Success Rate
                    <Tooltip text="The ratio of successfully completed tasks to total attempts. Higher reliability indicates better policy convergence." />
                 </p>
                 <p className="text-2xl font-mono text-white">{stats.rate.toFixed(1)}%</p>
             </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
             <div className="p-3 bg-violet-500/10 rounded-lg text-violet-500">
                 <Award size={24} />
             </div>
             <div>
                 <p className="text-slate-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                     Avg Reward
                     <Tooltip text="The mean Reinforcement Learning (RL) reward signal received per episode (scale 0.0 - 1.0). " />
                 </p>
                 <p className="text-2xl font-mono text-white">{stats.avgReward.toFixed(2)}</p>
             </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center bg-slate-900/50 p-3 rounded-xl border border-slate-800">
        <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
            <input 
                type="text" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks or reflections..." 
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
        </div>

        <div className="flex items-center gap-2 border-l border-slate-700 pl-4">
            <Filter size={16} className="text-slate-500" />
            <select 
                value={filterOutcome}
                onChange={(e) => setFilterOutcome(e.target.value as any)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 outline-none focus:border-violet-500"
            >
                <option value="All">All Outcomes</option>
                <option value="Success">Success Only</option>
                <option value="Failure">Failure Only</option>
            </select>

            <select 
                value={filterEnv}
                onChange={(e) => setFilterEnv(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 outline-none focus:border-violet-500"
            >
                <option value="All">All Environments</option>
                {environments.map(e => <option key={e} value={e as string}>{e}</option>)}
            </select>
        </div>
      </div>

      {/* Memory List */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scroll">
        {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-500">
                <Brain size={48} className="mb-4 opacity-20" />
                <p>No memories found matching your filters.</p>
            </div>
        ) : (
            filteredItems.map((item) => (
                <div key={item.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 hover:border-violet-500/30 transition-all group shadow-sm">
                    {/* Card Header */}
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-4">
                            <div className={`mt-1 p-2 h-fit rounded-lg ${item.outcome === 'Success' ? 'bg-emerald-500/10 text-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.1)]' : 'bg-red-500/10 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.1)]'}`}>
                                {item.outcome === 'Success' ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-200">{item.task}</h3>
                                <div className="flex flex-wrap items-center gap-3 mt-1.5">
                                    <span className="text-xs font-mono text-slate-500 bg-black/30 px-2 py-0.5 rounded border border-slate-800">ID: {item.id}</span>
                                    {item.environment && (
                                        <span className="text-xs text-blue-400 flex items-center gap-1 bg-blue-900/10 px-2 py-0.5 rounded border border-blue-800/30">
                                            <Globe size={10} /> {item.environment}
                                        </span>
                                    )}
                                    <span className="text-xs text-slate-500 flex items-center gap-1">
                                        <Clock size={10} /> {item.timestamp}
                                    </span>
                                    {item.reward !== undefined && (
                                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded flex items-center ${item.reward > 0 ? 'text-emerald-400 bg-emerald-900/10' : 'text-red-400 bg-red-900/10'}`}>
                                            R: {item.reward}
                                            <Tooltip text="The precise reward score (0-1) assigned by the environment for this episode." />
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                        {item.tags && (
                            <div className="flex gap-1 flex-wrap justify-end max-w-[200px]">
                                {item.tags.map(tag => (
                                    <span key={tag} className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded-full flex items-center gap-1 border border-slate-700">
                                        <Tag size={8} /> {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                    
                    {/* Visual Trajectory */}
                    <div className="mb-4">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block flex items-center gap-2">
                             Trajectory Chain
                             <Tooltip text="The sequence of actions (chain-of-thought) executed by the agent to attempt the task." />
                        </span>
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                            {item.trajectory.split('->').map((step, idx, arr) => (
                                <React.Fragment key={idx}>
                                    <div className="flex-shrink-0 bg-slate-950 border border-slate-700 px-3 py-1.5 rounded text-xs font-mono text-slate-300 whitespace-nowrap">
                                        {step.trim()}
                                    </div>
                                    {idx < arr.length - 1 && (
                                        <ChevronRight size={14} className="text-slate-600 flex-shrink-0" />
                                    )}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                    
                    {/* Reflection Box */}
                    <div className="relative">
                         <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-violet-500 to-indigo-500 rounded-l"></div>
                         <div className="bg-slate-950/50 rounded-r-lg p-3 pl-4 border border-slate-800 border-l-0">
                             <span className="text-violet-400 text-xs font-bold uppercase tracking-wider block mb-1 flex items-center gap-2">
                                <Sparkles size={12} /> 
                                Reflection (Learned Policy)
                                <Tooltip text="The self-critique or lesson extracted from this episode. This text is injected into the context window for future tasks to improve performance." />
                             </span>
                             <p className="text-sm text-slate-200 italic leading-relaxed">"{item.reflection}"</p>
                         </div>
                    </div>
                </div>
            ))
        )}
      </div>
    </div>
  );
};

// Import icons needed for internal components (Note: MonitorPlay was used in Chat but Globe is better here for Env)
import { Globe, Sparkles } from 'lucide-react';

export default MemoryInspector;
