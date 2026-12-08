import React from 'react';

/**
 * Page backdrop for landing / auth / app shell.
 * Deliberately quiet: a dark gradient with a faint grid that fades out.
 * (Props kept for backwards compatibility with earlier callers; ignored.)
 */
const AuroraBackground = () => (
    <div className="aurora" aria-hidden="true">
        <div className="aurora__grid" />
    </div>
);

export default AuroraBackground;
