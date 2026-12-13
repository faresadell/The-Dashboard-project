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
            background: 'var(--workspace-inset)',
            border: '1px solid var(--workspace-line)',
            backdropFilter: 'blur(12px)',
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
                    className={`relative shrink-0 px-3.5 py-2 text-[10px] font-semibold transition-colors rounded-md flex items-center gap-1.5 uppercase tracking-wide ${
                        isActive ? 'text-[#04202a]' : 'text-gray-400 hover:text-white'
                    }`}
                >
                    {isActive && (
                        <motion.span
                            layoutId={`subtab-pill-${layoutGroup}`}
                            className="absolute inset-0 rounded-lg"
                            style={{ background: 'var(--workspace-selected)' }}
                            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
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
