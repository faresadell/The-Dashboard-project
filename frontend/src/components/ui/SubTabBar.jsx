import React from 'react';
import { motion } from 'framer-motion';

/**
 * Secondary tab pill bar used inside each main tab section.
 * Renders a compact horizontal row of filter/sub-section buttons.
 */
const SubTabBar = ({ tabs = [], active, onChange, layoutGroup = 'subtab' }) => (
    <div
        role="tablist"
        className="tab-strip p-1 rounded-xl w-fit max-w-full mb-4 gap-0.5 relative"
        style={{
            background: 'rgba(2,10,14,0.55)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(12px)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)',
        }}
    >
        {tabs.map(tab => {
            const isActive = active === tab.id;
            return (
                <motion.button
                    key={tab.id}
                    id={`subtab-${tab.id}`}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onChange(tab.id)}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className={`relative shrink-0 px-3.5 py-2 text-[10px] font-extrabold transition-colors rounded-lg flex items-center gap-1.5 uppercase tracking-wider ${
                        isActive ? 'text-[#031418]' : 'text-gray-500 hover:text-white'
                    }`}
                >
                    {isActive && (
                        <motion.span
                            layoutId={`subtab-pill-${layoutGroup}`}
                            className="absolute inset-0 rounded-lg"
                            style={{
                                background: 'linear-gradient(120deg, #00f0ff, #4dbdb1 70%, #00ff9d)',
                                boxShadow: '0 4px 18px -4px rgba(0,240,255,0.6), inset 0 1px 0 rgba(255,255,255,0.35)',
                            }}
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                        {tab.icon && React.cloneElement(tab.icon, { className: 'h-3.5 w-3.5' })}
                        {tab.label}
                    </span>
                </motion.button>
            );
        })}
    </div>
);

export default SubTabBar;
