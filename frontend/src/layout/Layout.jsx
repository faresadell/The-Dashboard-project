import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import LiveConsole from '../components/dashboard/LiveConsole';
import ShortcutCheatsheet from '../components/ShortcutCheatsheet';
import QuickScanPopover from '../components/QuickScanPopover';
import CommandPalette from '../components/CommandPalette';
import NotificationsBell from '../components/NotificationsBell';
import { useEnvStore } from '../stores/envStore';
import { Search } from 'lucide-react';
import AuroraBackground from '../components/ui/AuroraBackground';
import api from '../services/api';
import useGlobalShortcuts from '../hooks/useGlobalShortcuts';

// ── Environment switcher ──────────────────────────────────────────────────────
const ENVS = [
    { id: 'all',        label: 'All'  },
    { id: 'lab',        label: 'Lab'  },
    { id: 'production', label: 'Prod' },
];

const EnvSwitcher = () => {
    const { activeEnv, setActiveEnv } = useEnvStore();
    return (
        <div
            className="flex items-center gap-0.5 rounded-xl p-0.5 relative"
            style={{ background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.08)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)' }}
            title="Scope filter — restricts Targets view by environment"
        >
            {ENVS.map(e => {
                const isActive = activeEnv === e.id;
                return (
                    <motion.button
                        key={e.id}
                        onClick={() => setActiveEnv(e.id)}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.95 }}
                        className={`relative px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors ${
                            isActive ? 'text-cyan-200' : 'text-gray-500 hover:text-gray-200'
                        }`}
                    >
                        {isActive && (
                            <motion.span
                                layoutId="env-switcher-active"
                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                className="absolute inset-0 rounded-lg"
                                style={{ background: 'linear-gradient(135deg, rgba(0,240,255,0.18), rgba(77,189,177,0.10))', border: '1px solid rgba(0,240,255,0.35)', boxShadow: '0 0 16px rgba(0,240,255,0.18)' }}
                            />
                        )}
                        <span className="relative z-10">{e.label}</span>
                    </motion.button>
                );
            })}
        </div>
    );
};

// ── Health pill ───────────────────────────────────────────────────────────────
const HealthPill = ({ label, healthy }) => (
    <motion.div
        layout
        animate={{
            backgroundColor: healthy ? 'rgba(0,255,157,0.07)' : 'rgba(255,45,111,0.09)',
            borderColor:     healthy ? 'rgba(0,255,157,0.25)' : 'rgba(255,45,111,0.35)',
            color:           healthy ? '#5dffb8' : '#ff6f9c',
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-wider"
        role="status"
        aria-label={`${label} ${healthy ? 'healthy' : 'down'}`}
    >
        <span className={`live-dot ${healthy ? '' : 'live-dot--off'}`} />
        {label}
    </motion.div>
);

// ── Top command bar ───────────────────────────────────────────────────────────
const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || '');

const TopBar = ({ onQuickScan, isScanning }) => {
    const [health, setHealth] = useState({ api: true, redis: true, workers: true });

    const checkHealth = useCallback(async () => {
        try {
            const { data } = await api.get('/health', { baseURL: '' });  // hits /health directly
            setHealth({
                api:     data.api     ?? true,
                redis:   data.redis   ?? false,
                workers: data.workers ?? false,
            });
        } catch {
            setHealth({ api: false, redis: false, workers: false });
        }
    }, []);

    useEffect(() => {
        checkHealth();
        const interval = setInterval(checkHealth, 30_000);
        return () => clearInterval(interval);
    }, [checkHealth]);

    const openPalette = () => window.dispatchEvent(new CustomEvent('dashboard:open-palette'));

    return (
        <div
            className="h-14 px-6 flex items-center gap-4 shrink-0 relative z-10"
            style={{
                background: 'linear-gradient(180deg, rgba(8,18,26,0.82), rgba(8,18,26,0.6))',
                backdropFilter: 'blur(18px) saturate(1.4)',
                WebkitBackdropFilter: 'blur(18px) saturate(1.4)',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                boxShadow: '0 10px 30px -20px rgba(0,0,0,0.8)',
            }}
        >
            <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(0,240,255,0.35), transparent)' }} />
            {/* Command palette trigger — opens the real ⌘K palette */}
            <button
                type="button"
                onClick={openPalette}
                className="group flex items-center gap-2.5 flex-1 max-w-md bg-white/[0.04] border border-white/10 rounded-xl px-3.5 py-2 hover:border-cyan-400/50 hover:bg-white/[0.07] hover:shadow-[0_0_24px_-6px_rgba(0,240,255,0.35)] transition-all duration-300 text-left"
                title="Open command palette"
            >
                <Search className="h-4 w-4 text-gray-500 group-hover:text-cyan-300 transition-colors shrink-0" />
                <span className="text-xs text-gray-500 font-mono flex-1 truncate">
                    Search or jump to…
                </span>
                <span className="text-[10px] text-gray-400 font-mono border border-white/15 bg-black/20 rounded-md px-1.5 py-0.5 shrink-0">
                    {isMac ? '⌘' : 'Ctrl'} K
                </span>
            </button>

            {/* Health pills */}
            <div className="hidden md:flex items-center gap-2">
                <HealthPill label="API"     healthy={health.api} />
                <HealthPill label="Redis"   healthy={health.redis} />
                <HealthPill label="Workers" healthy={health.workers} />
            </div>

            {/* Environment scope switcher */}
            <div className="hidden md:block">
                <EnvSwitcher />
            </div>

            <div className="flex-1" />

            {/* Notifications bell */}
            <NotificationsBell />

            {/* Quick scan — confirmation popover, runs scan on Run, opens full config on Configure */}
            <QuickScanPopover isScanning={isScanning} onScanStarted={onQuickScan} />
        </div>
    );
};

// ── Main layout ───────────────────────────────────────────────────────────────
const Layout = ({ children, activeTab, onTabChange, onQuickScan, isScanning }) => {
    useGlobalShortcuts();
    return (
    <div className="min-h-screen text-gray-100 font-sans flex flex-row overflow-hidden">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        {/* Living ambient background: aurora blobs + constellation canvas */}
        <AuroraBackground />

        <Sidebar activeTab={activeTab} onTabChange={onTabChange} />

        <div className="flex-1 flex flex-col h-screen relative z-10 w-full min-w-0">
            <TopBar onQuickScan={onQuickScan} isScanning={isScanning} />
            <main id="main-content" className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-20 overflow-y-auto custom-scrollbar w-full">
                {children}
            </main>
        </div>

        <LiveConsole />
        <ShortcutCheatsheet />
        <CommandPalette />
    </div>
    );
};

export default Layout;
