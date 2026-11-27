import React, { useState } from 'react';
import { Terminal, Copy, Check, Maximize2, Minimize2 } from 'lucide-react';

interface LogItem {
  type: string;
  text: string;
  time?: string;
}

interface TerminalLogProps {
  logs: LogItem[];
  title?: string;
  maxHeight?: string;
}

export const TerminalLog: React.FC<TerminalLogProps> = ({
  logs,
  title = 'CRISISCOMPILER DIAGNOSTIC TERMINAL',
  maxHeight = 'max-h-64'
}) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleCopy = () => {
    const raw = logs.map(l => `[${l.type}] ${l.text}`).join('\n');
    navigator.clipboard.writeText(raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTagStyle = (type: string) => {
    switch (type.toUpperCase()) {
      case 'SUCCESS':
        return 'text-emerald-400 bg-emerald-950/60 border-emerald-800';
      case 'ERROR':
      case 'CRITICAL':
        return 'text-rose-400 bg-rose-950/60 border-rose-800';
      case 'WARNING':
        return 'text-amber-400 bg-amber-950/60 border-amber-800';
      case 'AUTO-FIX':
        return 'text-blue-400 bg-blue-950/60 border-blue-800 font-bold';
      case 'INFO':
      default:
        return 'text-sky-400 bg-sky-950/60 border-sky-800';
    }
  };

  return (
    <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs shadow-lg">
      {/* Terminal Title Bar */}
      <div className="bg-slate-900/90 px-4 py-2.5 flex items-center justify-between border-b border-slate-800/80">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block"></span>
          </div>
          <span className="text-slate-400 font-semibold tracking-wider text-[11px] ml-2 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-blue-400" />
            {title}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopy}
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
            title="Copy logs"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
            title={isExpanded ? 'Collapse terminal' : 'Expand terminal'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Terminal Stream */}
      <div className={`p-4 overflow-y-auto space-y-2 select-text ${isExpanded ? 'max-h-96' : maxHeight}`}>
        {logs.length === 0 ? (
          <div className="text-slate-500 italic">Listening for compiler & simulation events...</div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="flex items-start space-x-2.5 leading-relaxed hover:bg-slate-900/50 p-0.5 rounded">
              <span className="text-slate-600 text-[10px] select-none pt-0.5">{`0${index + 1}`.slice(-2)}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border uppercase tracking-wider ${getTagStyle(log.type)}`}>
                [{log.type}]
              </span>
              <span className="text-slate-300 break-words flex-1">{log.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
