import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const severityConfig = {
    critical: { bg: 'rgba(244,63,94,0.12)',    border: 'rgba(244,63,94,0.45)',    color: '#f43f5e', pulse: true  },
    high:     { bg: 'rgba(251,146,60,0.12)',   border: 'rgba(251,146,60,0.4)',    color: '#fb923c', pulse: false },
    medium:   { bg: 'rgba(251,191,36,0.12)',   border: 'rgba(251,191,36,0.4)',    color: '#fbbf24', pulse: false },
    low:      { bg: 'rgba(34,211,238,0.08)',   border: 'rgba(34,211,238,0.28)',   color: '#22d3ee', pulse: false },
    safe:     { bg: 'rgba(52,211,153,0.10)',   border: 'rgba(52,211,153,0.38)',   color: '#34d399', pulse: false },
    info:     { bg: 'rgba(124,156,255,0.08)', border: 'rgba(124,156,255,0.28)', color: '#7c9cff', pulse: false },
    warning:  { bg: 'rgba(251,191,36,0.12)',   border: 'rgba(251,191,36,0.4)',    color: '#fbbf24', pulse: false },
    running:  { bg: 'rgba(34,211,238,0.1)',    border: 'rgba(34,211,238,0.4)',    color: '#22d3ee', pulse: true  },
    queued:   { bg: 'rgba(124,156,255,0.1)',  border: 'rgba(124,156,255,0.35)', color: '#7c9cff', pulse: false },
    completed:{ bg: 'rgba(52,211,153,0.1)',    border: 'rgba(52,211,153,0.35)',   color: '#34d399', pulse: false },
    failed:   { bg: 'rgba(244,63,94,0.12)',    border: 'rgba(244,63,94,0.4)',     color: '#f43f5e', pulse: false },
};

export const CyberBadge = ({ label, type = 'info', dot = true, className = '' }) => {
    const key = (type || 'info').toLowerCase();
    const cfg = severityConfig[key] || severityConfig.info;

    return (
        <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
                key={`${key}:${label}`}
                layout
                initial={{ opacity: 0, scale: 0.85, y: -2 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: 2 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                whileHover={{ scale: 1.05 }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest font-outfit border ${cfg.pulse ? 'animate-pulse' : ''} ${className}`}
                style={{ color: cfg.color, background: cfg.bg, borderColor: cfg.border }}
            >
                {dot && (
                    <span
                        className="inline-block w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: cfg.color, boxShadow: `0 0 5px ${cfg.color}` }}
                    />
                )}
                {label}
            </motion.span>
        </AnimatePresence>
    );
};

export default CyberBadge;
