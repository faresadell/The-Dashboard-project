import React from 'react';
import { motion } from 'framer-motion';
import { staggerItem } from '../../lib/motion';

/**
 * Card surface used by KPI tiles and landing feature cards.
 * Border brightens on hover; no movement, glow or cursor effects.
 * `accent`, `lift` are accepted for backwards compatibility but unused.
 */
const SpotlightCard = ({
    children,
    className = '',
    as: Tag = motion.div,
    variants = staggerItem,
    accent, // eslint-disable-line no-unused-vars
    lift,   // eslint-disable-line no-unused-vars
    ...rest
}) => (
    <Tag variants={variants} className={`glass-pro hover:border-white/20 ${className}`} {...rest}>
        {children}
    </Tag>
);

export default SpotlightCard;
