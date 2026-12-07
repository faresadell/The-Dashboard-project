import React, { useEffect, useRef } from 'react';

/**
 * AuroraBackground — fixed, full-viewport ambient layer.
 *
 *  • three slow-drifting colour blobs + masked grid + film noise (pure CSS)
 *  • optional constellation canvas: drifting nodes that link up when close,
 *    and gently lean toward the cursor — a quiet nod to "network topology".
 *
 * The canvas pauses when the tab is hidden and is skipped entirely for users
 * who prefer reduced motion, so it costs nothing where it isn't wanted.
 */
const AuroraBackground = ({ particles = true, density = 0.00006, linkDistance = 140 }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!particles) return undefined;
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

        const ctx = canvas.getContext('2d');
        let w = 0, h = 0, raf = 0, nodes = [];
        const mouse = { x: -9999, y: -9999 };
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const resize = () => {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.min(90, Math.max(24, Math.floor(w * h * density)));
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.28,
                vy: (Math.random() - 0.5) * 0.28,
                r: Math.random() * 1.4 + 0.6,
            }));
        };

        const frame = () => {
            ctx.clearRect(0, 0, w, h);
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                a.x += a.vx; a.y += a.vy;
                if (a.x < -20) a.x = w + 20; else if (a.x > w + 20) a.x = -20;
                if (a.y < -20) a.y = h + 20; else if (a.y > h + 20) a.y = -20;

                // soft attraction toward the cursor
                const mdx = mouse.x - a.x, mdy = mouse.y - a.y;
                const md = Math.hypot(mdx, mdy);
                if (md < 180 && md > 0.1) { a.x += (mdx / md) * 0.35; a.y += (mdy / md) * 0.35; }

                ctx.beginPath();
                ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(0,240,255,0.55)';
                ctx.fill();

                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const d = Math.hypot(a.x - b.x, a.y - b.y);
                    if (d < linkDistance) {
                        ctx.strokeStyle = `rgba(77,189,177,${(1 - d / linkDistance) * 0.28})`;
                        ctx.lineWidth = 0.7;
                        ctx.beginPath();
                        ctx.moveTo(a.x, a.y);
                        ctx.lineTo(b.x, b.y);
                        ctx.stroke();
                    }
                }
            }
            raf = requestAnimationFrame(frame);
        };

        const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
        const onLeave = () => { mouse.x = mouse.y = -9999; };
        const onVisibility = () => {
            cancelAnimationFrame(raf);
            if (!document.hidden) raf = requestAnimationFrame(frame);
        };

        resize();
        raf = requestAnimationFrame(frame);
        window.addEventListener('resize', resize);
        window.addEventListener('mousemove', onMove, { passive: true });
        window.addEventListener('mouseout', onLeave);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseout', onLeave);
            document.removeEventListener('visibilitychange', onVisibility);
        };
    }, [particles, density, linkDistance]);

    return (
        <div className="aurora" aria-hidden="true">
            <div className="aurora__blob aurora__blob--a" />
            <div className="aurora__blob aurora__blob--b" />
            <div className="aurora__blob aurora__blob--c" />
            <div className="aurora__grid" />
            {particles && <canvas ref={canvasRef} className="absolute inset-0 opacity-70" />}
            <div className="aurora__noise" />
            <div className="aurora__vignette" />
        </div>
    );
};

export default AuroraBackground;
