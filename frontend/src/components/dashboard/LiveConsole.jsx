import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TerminalSquare, X, Minimize2, Maximize2, Trash2, ChevronsDown, Copy, Check } from 'lucide-react';
import { useRealTime } from '../../context/RealTimeContext';

// Level colours are tuned for the light console surface the workspace theme
// gives this drawer, so each stays at or above 4.5:1 contrast on it.
const LOG_COLORS = {
    critical: 'text-red-700',
    high:     'text-orange-700',
    medium:   'text-amber-700',
    info:     'text-sky-700',
    success:  'text-emerald-700',
    warning:  'text-amber-700',
    error:    'text-red-700',
    default:  'text-gray-600',
};

const getLogClass = (level) => LOG_COLORS[String(level || '').toLowerCase()] || LOG_COLORS.default;

const formatTime = (timestamp) => {
    const d = timestamp ? new Date(timestamp) : new Date();
    if (Number.isNaN(d.getTime())) return '--:--:--';
    return d.toLocaleTimeString([], { hour12: false });
};

/**
 * LiveConsole
 * A retractable bottom-drawer terminal showing the backend event stream.
 *
 * Every line here comes from the real WebSocket feed held in RealTimeContext
 * (Redis → FastAPI → /ws/logs → LOG_STREAM events). The console never invents
 * activity: with no connection and no events it says so.
 */
const LiveConsole = () => {
    const { state } = useRealTime();
    const [isOpen, setIsOpen] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const [clearedAt, setClearedAt] = useState(null);
    const [autoScroll, setAutoScroll] = useState(true);
    const [copied, setCopied] = useState(false);
    const logsEndRef = useRef(null);

    const isConnected = Boolean(state?.isConnected);

    // Context keeps the newest entry first; the console reads oldest → newest.
    const entries = (state?.orchestrationLog || [])
        .filter(e => !clearedAt || new Date(e.timestamp).getTime() > clearedAt)
        .slice(0, 500)
        .reverse();

    const lines = entries.map(e => {
        const agent = e.agent ? `[${String(e.agent).toUpperCase()}] ` : '';
        return { key: `${e.timestamp}-${e.message}`, level: e.level, text: `[${formatTime(e.timestamp)}] ${agent}${e.message}` };
    });

    useEffect(() => {
        if (autoScroll && logsEndRef.current && isOpen) {
            logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [lines.length, autoScroll, isOpen]);

    const clearLogs = useCallback(() => setClearedAt(Date.now()), []);

    const copyLogs = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(lines.map(l => l.text).join('\n'));
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard access can be blocked by the browser; nothing to copy.
        }
    }, [lines]);

    const drawerHeight = isMaximized ? 'h-[70vh]' : 'h-[280px]';

    return (
        <>
            {/* Toggle Button — always visible at bottom right */}
            <AnimatePresence>
            {!isOpen && (
                <motion.button
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setIsOpen(true)}
                    className="fixed bottom-0 right-6 z-50 flex items-center gap-2 px-4 py-2 bg-black/90 border border-cyber-accent/30 text-cyber-accent text-[10px] font-black uppercase tracking-widest rounded-t-xl hover:bg-cyber-accent/10 hover:border-cyber-accent/60 transition-colors group backdrop-blur-xl shadow-neon"
                    id="live-console-toggle"
                >
                    <TerminalSquare className="h-3.5 w-3.5" />
                    <span>Live Console</span>
                    <span className="relative flex h-1.5 w-1.5">
                        {isConnected && (
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyber-success opacity-75" />
                        )}
                        <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isConnected ? 'bg-cyber-success' : 'bg-gray-600'}`} />
                    </span>
                </motion.button>
            )}
            </AnimatePresence>

            {/* Drawer Panel */}
            <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', stiffness: 280, damping: 30 }}
                    className={`workspace-console fixed bottom-0 left-0 right-0 z-50 ${drawerHeight} flex flex-col bg-black/95 backdrop-blur-xl border-t border-cyber-accent/20 shadow-[0_-10px_60px_rgba(0,0,0,0.8)]`}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                >
                    {/* Console Header */}
                    <div className="flex items-center justify-between px-4 py-2 bg-black/60 border-b border-white/5 shrink-0">
                        <div className="flex items-center gap-3">
                            {/* macOS-style traffic lights */}
                            <div className="flex gap-1.5">
                                <div className="h-3 w-3 rounded-full bg-red-500/80 hover:bg-red-400 cursor-pointer" onClick={() => setIsOpen(false)} title="Close" />
                                <div className="h-3 w-3 rounded-full bg-yellow-500/80 hover:bg-yellow-400 cursor-pointer" onClick={() => setIsOpen(false)} title="Minimize" />
                                <div className="h-3 w-3 rounded-full bg-green-500/80 hover:bg-green-400 cursor-pointer" onClick={() => setIsMaximized(!isMaximized)} title="Maximize" />
                            </div>
                            <TerminalSquare className="h-3.5 w-3.5 text-cyber-accent" />
                            <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Console</span>
                            <span className="text-[9px] font-mono text-gray-600">— agent event stream</span>
                        </div>

                        <div className="flex items-center gap-2">
                            {/* Auto-scroll toggle */}
                            <label className="flex items-center gap-1.5 text-[9px] font-bold text-gray-500 uppercase cursor-pointer hover:text-white transition-colors select-none">
                                <input
                                    type="checkbox"
                                    checked={autoScroll}
                                    onChange={e => setAutoScroll(e.target.checked)}
                                    className="w-3 h-3 accent-cyan-400"
                                />
                                Auto-scroll
                            </label>
                            {/* Copy */}
                            <button onClick={() => { void copyLogs(); }} className="p-1.5 rounded hover:bg-white/10 text-gray-500 hover:text-white transition-colors" title="Copy all logs">
                                {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
                            </button>
                            {/* Clear */}
                            <button onClick={clearLogs} className="p-1.5 rounded hover:bg-white/10 text-gray-500 hover:text-white transition-colors" title="Clear console">
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                            {/* Maximize */}
                            <button onClick={() => setIsMaximized(!isMaximized)} className="p-1.5 rounded hover:bg-white/10 text-gray-500 hover:text-white transition-colors" title={isMaximized ? 'Restore' : 'Maximize'}>
                                {isMaximized ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                            </button>
                            {/* Close */}
                            <button onClick={() => setIsOpen(false)} className="p-1.5 rounded hover:bg-white/10 text-gray-500 hover:text-red-400 transition-colors" title="Close">
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    {/* Log Output */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-0.5 relative" id="console-output">
                        {/* Scanning line effect */}
                        <div className="absolute top-0 left-0 right-0 h-px bg-cyber-neon/20 shadow-[0_0_8px_rgba(34,211,238,0.4)] animate-scan-line pointer-events-none" />

                        {lines.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-gray-700 gap-2">
                                <TerminalSquare className="h-8 w-8" />
                                <span className="text-[10px] uppercase tracking-widest">
                                    {isConnected ? 'No events yet' : 'Stream offline'}
                                </span>
                                <span className="text-[10px] text-gray-600 max-w-md text-center leading-relaxed">
                                    {isConnected
                                        ? 'The console shows only what the backend reports. Lines appear here when a scan or an agent publishes an event.'
                                        : 'Not connected to the event stream, so there is nothing to show. Reconnecting automatically.'}
                                </span>
                            </div>
                        )}

                        {lines.map((line, i) => (
                            <motion.div
                                key={line.key}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.18, ease: 'easeOut' }}
                                className={`text-[11px] leading-6 ${getLogClass(line.level)}`}
                            >
                                <span className="text-gray-700 select-none mr-2">{String(i + 1).padStart(3, ' ')} │</span>
                                <span>{line.text}</span>
                            </motion.div>
                        ))}
                        <div ref={logsEndRef} />
                    </div>

                    {/* Status Bar */}
                    <div className="px-4 py-1 bg-black/60 border-t border-white/5 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-3 text-[9px] font-mono text-gray-600">
                            <span className="flex items-center gap-1">
                                <span className={`h-1.5 w-1.5 rounded-full inline-block ${isConnected ? 'bg-cyber-success animate-pulse' : 'bg-gray-600'}`} />
                                {isConnected ? 'STREAM CONNECTED' : 'STREAM OFFLINE'}
                            </span>
                            <span>{lines.length} lines</span>
                        </div>
                        <button
                            onClick={() => logsEndRef.current?.scrollIntoView({ behavior: 'smooth' })}
                            className="text-[9px] font-mono text-gray-600 hover:text-cyber-accent flex items-center gap-1 transition-colors"
                        >
                            <ChevronsDown className="h-3 w-3" />Scroll to bottom
                        </button>
                    </div>
                </motion.div>
            )}
            </AnimatePresence>
        </>
    );
};

export default LiveConsole;
