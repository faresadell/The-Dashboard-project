import React from 'react';
import { motion } from 'framer-motion';

/**
 * CyberButton — flat solid button, short functional motion.
 * variants: 'primary' | 'secondary' | 'danger' | 'ghost'
 * sizes:    'sm' | 'md' | 'lg'
 */
export const CyberButton = ({
    children,
    variant = 'primary',
    size = 'md',
    disabled = false,
    loading = false,
    onClick,
    className = '',
    ...props
}) => {
    const variants = {
        primary:   'bg-cyan-400 text-[#04202a] hover:bg-cyan-300',
        secondary: 'border border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/15 hover:border-cyan-400',
        danger:    'bg-rose-600 text-white hover:bg-rose-500',
        ghost:     'text-gray-400 hover:text-white hover:bg-white/8',
    };
    const sizes = {
        sm: 'px-3 py-1.5 text-[11px] gap-1.5',
        md: 'px-4 py-2   text-xs   gap-2',
        lg: 'px-6 py-2.5 text-sm   gap-2',
    };

    const isInteractive = !disabled && !loading;

    return (
        <motion.button
            onClick={isInteractive ? onClick : undefined}
            disabled={disabled || loading}
            whileHover={undefined}
            whileTap={isInteractive ? { scale: 0.98 } : undefined}
            transition={{ duration: 0.12 }}
            className={`
                relative overflow-hidden group
                ${variants[variant]} ${sizes[size]}
                inline-flex items-center justify-center
                font-semibold tracking-wide
                rounded-lg transition-colors duration-150
                disabled:opacity-40 disabled:cursor-not-allowed
                ${className}
            `}
            {...props}
        >
            {/* Loading spinner */}
            {loading && (
                <svg className="animate-spin h-3 w-3 mr-2" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
            )}
            <span className="relative z-10 flex items-center gap-2">{children}</span>
        </motion.button>
    );
};

export default CyberButton;
