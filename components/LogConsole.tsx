import React, { useEffect, useRef } from 'react';
import { LogMessage } from '../types';
import { Download, Eraser, Pause, Play } from 'lucide-react';

interface LogConsoleProps {
  logs: LogMessage[];
  isPaused: boolean;
  onTogglePause: () => void;
  onClear: () => void;
}

const LogConsole: React.FC<LogConsoleProps> = ({ logs, isPaused, onTogglePause, onClear }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isPaused && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isPaused]);

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
          </div>
          <span className="text-xs font-mono text-slate-400 ml-2">stdout / stderr</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onTogglePause}
            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
            title={isPaused ? "Resume Scroll" : "Pause Scroll"}
          >
            {isPaused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <button 
            onClick={onClear}
            className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
            title="Clear Logs"
          >
            <Eraser size={14} />
          </button>
          <button className="p-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors">
            <Download size={14} />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs custom-scroll">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-600">
            <p>Waiting for process logs...</p>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="mb-1 flex gap-3 hover:bg-slate-900/50 p-0.5 rounded">
              <span className="text-slate-500 min-w-[70px] select-none">{log.timestamp}</span>
              <span className={`font-bold min-w-[50px] select-none ${
                log.level === 'ERROR' ? 'text-red-500' :
                log.level === 'WARNING' ? 'text-yellow-500' :
                log.level === 'DEBUG' ? 'text-blue-500' : 'text-green-500'
              }`}>
                [{log.level}]
              </span>
              <span className="text-slate-300 break-all">{log.message}</span>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default LogConsole;