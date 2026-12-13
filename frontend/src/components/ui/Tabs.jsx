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
                        className={`relative shrink-0 px-4 py-3 text-sm font-medium rounded-t-md transition-colors ${
                            isActive ? 'text-white' : 'text-gray-400 hover:text-gray-100'
                        }`}
                    >
                        <span className="flex items-center gap-2">
                            {tab.icon && React.cloneElement(tab.icon, { className: `h-4 w-4 ${isActive ? 'text-cyber-accent' : ''}` })}
                            {tab.label}
                        </span>
                        {isActive && (
                            <>
                                <motion.span
                                    layoutId="tabs-indicator"
                                    className="absolute left-0 right-0 -bottom-px h-0.5"
                                    style={{ background: 'var(--workspace-blue, #274fa8)' }}
                                    transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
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
