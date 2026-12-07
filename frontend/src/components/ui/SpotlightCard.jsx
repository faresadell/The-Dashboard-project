import React, { useCallback } from 'react';
import { motion } from 'framer-motion';
import { staggerItem } from '../../lib/motion';

/**
 * SpotlightCard — glass panel whose highlight follows the cursor.
 * Pure CSS custom properties (--mx / --my) are updated on mousemove, so there
 * is no React re-render per pixel. Pass `accent` as "r,g,b" to tint the glow.
 */
const SpotlightCard = ({
    children,
    className = '',
    accent = '0,240,255',
    lift = true,
    as: Tag = motion.div,
    variants = staggerItem,
    style,
    ...rest
}) => {
    const onMove = useCallback((e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, []);

    return (
        <Tag
            variants={variants}
            onMouseMove={onMove}
            whileHover={lift ? { y: -3 } : undefined}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className={`glass-pro spotlight ${className}`}
            style={{ '--spot': accent, ...style }}
            {...rest}
        >
            {children}
        </Tag>
    );
};

export default SpotlightCard;
