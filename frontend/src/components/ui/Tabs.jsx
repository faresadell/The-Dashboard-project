import React from 'react';
import { motion } from 'framer-motion';

/**
 * Main section tabs. The active tab gets a glowing gradient underline that
 * glides between tabs (shared layoutId). The strip scrolls horizontally on
 * narrow screens and supports arrow-key navigation.
 */
const Tabs = ({ tabs, activeTab, onChange }) => {
    const onKeyDown = (e, index) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        onChange(tabs[next].id);
        document.getElementById(`maintab-${tabs[next].id}`)?.focus();
    };

    return (
        <div role="tablist" className="tab-strip relative mb-6 gap-1" style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            {tabs.map((tab, index) => {
                const isActive = activeTab === tab.id;
                return (
                    <motion.button
                        key={tab.id}
                        id={`maintab-${tab.id}`}
                        role="tab"
                        aria-selected={isActive}
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => onChange(tab.id)}
                        onKeyDown={(e) => onKeyDown(e, index)}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className={`relative shrink-0 px-5 py-3 text-sm font-semibold rounded-t-xl transition-colors ${
                            isActive ? 'text-white' : 'text-gray-400 hover:text-gray-100 hover:bg-white/[0.03]'
                        }`}
                    >
                        <span className="flex items-center gap-2">
                            {tab.icon && React.cloneElement(tab.icon, { className: `h-4 w-4 ${isActive ? 'text-cyber-accent' : ''}` })}
                            {tab.label}
                        </span>
                        {isActive && (
                            <>
                                <motion.span
                                    layoutId="tabs-glow"
                                    className="absolute inset-0 rounded-t-xl pointer-events-none"
                                    style={{ background: 'linear-gradient(180deg, transparent 40%, rgba(0,240,255,0.10))' }}
                                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                />
                                <motion.span
                                    layoutId="tabs-indicator"
                                    className="absolute left-2 right-2 -bottom-px h-0.5 rounded-full"
                                    style={{ background: 'linear-gradient(90deg, #00f0ff, #4dbdb1)', boxShadow: '0 0 14px #00f0ff' }}
                                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                />
                            </>
                        )}
                    </motion.button>
                );
            })}
        </div>
    );
};

export default Tabs;
