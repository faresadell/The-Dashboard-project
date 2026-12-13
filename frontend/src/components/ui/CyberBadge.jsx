import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const severityConfig = {
    critical: { bg: 'rgba(229,72,77,0.12)',    border: 'rgba(229,72,77,0.45)',    color: '#E5484D', pulse: true  },
    high:     { bg: 'rgba(247,107,21,0.12)',   border: 'rgba(247,107,21,0.4)',    color: '#F76B15', pulse: false },
    medium:   { bg: 'rgba(245,165,36,0.12)',   border: 'rgba(245,165,36,0.4)',    color: '#F5A524', pulse: false },
    low:      { bg: 'rgba(232,176,75,0.08)',   border: 'rgba(232,176,75,0.28)',   color: '#E8B04B', pulse: false },
    safe:     { bg: 'rgba(46,182,125,0.10)',   border: 'rgba(46,182,125,0.38)',   color: '#2EB67D', pulse: false },
    info:     { bg: 'rgba(125,162,248,0.08)', border: 'rgba(125,162,248,0.28)', color: '#7DA2F8', pulse: false },
    warning:  { bg: 'rgba(245,165,36,0.12)',   border: 'rgba(245,165,36,0.4)',    color: '#F5A524', pulse: false },
    running:  { bg: 'rgba(232,176,75,0.1)',    border: 'rgba(232,176,75,0.4)',    color: '#E8B04B', pulse: true  },
    queued:   { bg: 'rgba(125,162,248,0.1)',  border: 'rgba(125,162,248,0.35)', color: '#7DA2F8', pulse: false },
    completed:{ bg: 'rgba(46,182,125,0.1)',    border: 'rgba(46,182,125,0.35)',   color: '#2EB67D', pulse: false },
    failed:   { bg: 'rgba(229,72,77,0.12)',    border: 'rgba(229,72,77,0.4)',     color: '#E5484D', pulse: false },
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
