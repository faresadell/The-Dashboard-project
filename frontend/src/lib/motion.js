/**
 * Shared Framer Motion presets for the whole app.
 *
 * Every page/component imports its enter/exit choreography from here so the
 * motion language stays consistent: one easing curve, one set of durations,
 * one stagger rhythm.
 */

// Primary "expo-out" curve — fast start, long soft landing.
export const EASE_OUT = [0.16, 1, 0.3, 1];
// Symmetric curve for things that move in and back out.
export const EASE_IN_OUT = [0.65, 0, 0.35, 1];

// Spring presets
export const SPRING_SOFT   = { type: 'spring', stiffness: 220, damping: 26 };
export const SPRING_SNAPPY = { type: 'spring', stiffness: 380, damping: 28 };
export const SPRING_BOUNCY = { type: 'spring', stiffness: 420, damping: 18 };

// ── Page / section level ──────────────────────────────────────────────────────
export const fadeInUp = {
    initial: { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0,  transition: { duration: 0.45, ease: EASE_OUT } },
    exit:    { opacity: 0, y: -8, transition: { duration: 0.2,  ease: EASE_IN_OUT } },
};

export const fadeIn = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.35, ease: EASE_OUT } },
    exit:    { opacity: 0, transition: { duration: 0.18 } },
};

export const scaleIn = {
    initial: { opacity: 0, scale: 0.94 },
    animate: { opacity: 1, scale: 1,    transition: { duration: 0.4, ease: EASE_OUT } },
    exit:    { opacity: 0, scale: 0.97, transition: { duration: 0.15 } },
};

export const slideInLeft = {
    initial: { opacity: 0, x: -24 },
    animate: { opacity: 1, x: 0,   transition: { duration: 0.45, ease: EASE_OUT } },
    exit:    { opacity: 0, x: -16, transition: { duration: 0.18 } },
};

// ── Stagger containers ────────────────────────────────────────────────────────
/**
 * Parent variants that stagger their children.
 * @param {number} delayChildren   seconds before the first child starts
 * @param {number} staggerChildren seconds between each child
 */
export const stagger = (delayChildren = 0, staggerChildren = 0.07) => ({
    initial: {},
    animate: { transition: { delayChildren, staggerChildren } },
    exit:    { transition: { staggerChildren: 0.02, staggerDirection: -1 } },
});

export const staggerItem = {
    initial: { opacity: 0, y: 16, scale: 0.985 },
    animate: { opacity: 1, y: 0,  scale: 1, transition: { duration: 0.5, ease: EASE_OUT } },
    exit:    { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

// ── Overlays ──────────────────────────────────────────────────────────────────
export const backdrop = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.2 } },
    exit:    { opacity: 0, transition: { duration: 0.18 } },
};

export const modalBody = {
    initial: { opacity: 0, y: 18, scale: 0.96 },
    animate: { opacity: 1, y: 0,  scale: 1,    transition: { type: 'spring', stiffness: 340, damping: 28 } },
    exit:    { opacity: 0, y: 10, scale: 0.97, transition: { duration: 0.14 } },
};

export const drawerRight = {
    initial: { x: '100%', opacity: 0.6 },
    animate: { x: 0,      opacity: 1,   transition: { type: 'spring', stiffness: 320, damping: 36 } },
    exit:    { x: '100%', opacity: 0.6, transition: { duration: 0.22, ease: EASE_IN_OUT } },
};

export const toastVariants = {
    initial: { opacity: 0, x: 60, scale: 0.94 },
    animate: { opacity: 1, x: 0,  scale: 1,    transition: { type: 'spring', stiffness: 380, damping: 26 } },
    exit:    { opacity: 0, x: 80, scale: 0.94, transition: { duration: 0.2, ease: EASE_IN_OUT } },
};

// ── Hover / tap presets (spread straight onto a motion element) ───────────────
export const hoverLift = {
    whileHover: { y: -3, transition: SPRING_SNAPPY },
    whileTap:   { scale: 0.98 },
};

export const hoverGlow = (color = '34,211,238') => ({
    whileHover: {
        y: -2,
        boxShadow: `0 12px 40px rgba(${color},0.18), 0 0 0 1px rgba(${color},0.35)`,
        transition: SPRING_SNAPPY,
    },
    whileTap: { scale: 0.985 },
});
