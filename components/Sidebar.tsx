
import React from 'react';
import { LayoutDashboard, FileJson, Terminal, BrainCircuit, Activity, MessageSquareCode, Settings, Wand2, Image } from 'lucide-react';
import { View } from '../types';

interface SidebarProps {
  currentView: View;
  onChangeView: (view: View) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView }) => {
  const navItems: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'autotrain', label: 'AutoTrain', icon: <Wand2 size={20} /> },
    { id: 'config', label: 'Configuration', icon: <FileJson size={20} /> },
    { id: 'chat', label: 'Chat & Tools', icon: <MessageSquareCode size={20} /> },
    { id: 'media', label: 'Media Gallery', icon: <Image size={20} /> },
    { id: 'logs', label: 'Live Logs', icon: <Terminal size={20} /> },
    { id: 'memory', label: 'Memory (ReMe)', icon: <BrainCircuit size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="w-64 h-screen bg-slate-900 border-r border-slate-800 flex flex-col shadow-xl z-20">
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
           <Activity size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-100 tracking-tight">AgentEvolver</h1>
          <p className="text-xs text-slate-500 font-mono">v2.4.0-pro</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onChangeView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentView === item.id
                ? 'bg-violet-600/10 text-violet-400 border border-violet-600/20'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-950 rounded-md p-3 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400">Environment</span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </div>
             <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">ReMe Service</span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
