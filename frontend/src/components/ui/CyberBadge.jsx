import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const severityConfig = {
    critical: { bg: 'rgba(225,29,72,0.12)',    border: 'rgba(225,29,72,0.45)',    color: '#E11D48', pulse: true  },
    high:     { bg: 'rgba(251,146,60,0.12)',   border: 'rgba(251,146,60,0.4)',    color: '#EA580C', pulse: false },
    medium:   { bg: 'rgba(217,119,6,0.12)',   border: 'rgba(217,119,6,0.4)',    color: '#D97706', pulse: false },
    low:      { bg: 'rgba(79,70,229,0.08)',   border: 'rgba(79,70,229,0.28)',   color: '#4F46E5', pulse: false },
    safe:     { bg: 'rgba(5,150,105,0.10)',   border: 'rgba(5,150,105,0.38)',   color: '#059669', pulse: false },
    info:     { bg: 'rgba(124,156,255,0.08)', border: 'rgba(124,156,255,0.28)', color: '#6366F1', pulse: false },
    warning:  { bg: 'rgba(217,119,6,0.12)',   border: 'rgba(217,119,6,0.4)',    color: '#D97706', pulse: false },
    running:  { bg: 'rgba(79,70,229,0.1)',    border: 'rgba(79,70,229,0.4)',    color: '#4F46E5', pulse: true  },
    queued:   { bg: 'rgba(124,156,255,0.1)',  border: 'rgba(124,156,255,0.35)', color: '#6366F1', pulse: false },
    completed:{ bg: 'rgba(5,150,105,0.1)',    border: 'rgba(5,150,105,0.35)',   color: '#059669', pulse: false },
    failed:   { bg: 'rgba(225,29,72,0.12)',    border: 'rgba(225,29,72,0.4)',     color: '#E11D48', pulse: false },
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
