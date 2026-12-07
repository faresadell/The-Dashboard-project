import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { ArrowRight, PlayCircle, ShieldAlert, Activity, Zap, LayoutDashboard, Radar, CheckCircle2 } from 'lucide-react';
import GradientButton from './shared/GradientButton';
import { stagger, staggerItem } from '../../lib/motion';
import { useAuth } from '../../hooks/useAuth';
import useCountUp from '../../hooks/useCountUp';

const HEADLINE_WORDS = ['missing.', 'ignoring.', 'overlooking.'];

/** Cycles through a list of words with a vertical slide. */
function RotatingWord({ words, interval = 2600 }) {
    const [i, setI] = useState(0);
    useEffect(() => {
        const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (reduced) return undefined;
        const t = setInterval(() => setI((n) => (n + 1) % words.length), interval);
        return () => clearInterval(t);
    }, [words, interval]);
    return (
        <span className="relative inline-block align-bottom overflow-hidden" style={{ height: '1.12em' }}>
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={words[i]}
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: '-100%', opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-block text-gradient"
                >
                    {words[i]}
                </motion.span>
            </AnimatePresence>
        </span>
    );
}

export default function Hero() {
    const { user } = useAuth();
    return (
        <section className="relative pt-32 pb-24 md:pt-44 md:pb-32 overflow-hidden">
            {/* Radial spotlight behind the headline */}
            <div
                className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 w-[1100px] max-w-[140vw] h-[600px] rounded-full opacity-60"
                style={{ background: 'radial-gradient(closest-side, rgba(0,240,255,0.12), transparent 70%)' }}
            />

            <div className="relative mx-auto max-w-7xl px-6 md:px-10">
                <motion.div
                    variants={stagger(0.05, 0.09)}
                    initial="initial"
                    animate="animate"
                    className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center"
                >
                    <div className="lg:col-span-7">
                        <motion.div
                            variants={staggerItem}
                            className="inline-flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full mb-7"
                            style={{
                                background: 'linear-gradient(90deg, rgba(0,240,255,0.12), rgba(77,189,177,0.05))',
                                border: '1px solid rgba(0,240,255,0.28)',
                                boxShadow: '0 0 30px -8px rgba(0,240,255,0.5)',
                            }}
                        >
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider text-[#031418] bg-gradient-to-r from-cyber-accent to-cyber-teal">NEW</span>
                            <span className="text-xs font-medium text-cyan-100/90 tracking-wide">
                                AI-assisted · deterministic · open-source core
                            </span>
                        </motion.div>

                        <motion.h1
                            variants={staggerItem}
                            className="font-display text-white text-[42px] sm:text-5xl lg:text-[68px] leading-[1.04] font-extrabold tracking-tight"
                        >
                            See the threats your SME
                            <br />
                            has been <RotatingWord words={HEADLINE_WORDS} />
                        </motion.h1>

                        <motion.p
                            variants={staggerItem}
                            className="mt-7 text-white/70 text-lg md:text-xl max-w-xl leading-relaxed"
                        >
                            Chain Nmap, Nuclei and OpenVAS into one deterministic pipeline.
                            Turn <span className="text-white font-semibold">1,000 raw alerts</span> into{' '}
                            <span className="text-white font-semibold">5 prioritized actions</span> — without hiring a SOC.
                        </motion.p>

                        <motion.div variants={staggerItem} className="mt-9 flex flex-wrap items-center gap-4">
                            {user ? (
                                <GradientButton to="/dashboard/overview" variant="primary" size="lg" icon={LayoutDashboard}>
                                    Open dashboard
                                </GradientButton>
                            ) : (
                                <GradientButton to="/signup" variant="primary" size="lg" icon={ArrowRight}>
                                    Start free
                                </GradientButton>
                            )}
                            <GradientButton href="#how-it-works" variant="secondary" size="lg" icon={PlayCircle}>
                                See how it works
                            </GradientButton>
                        </motion.div>

                        <motion.ul
                            variants={staggerItem}
                            className="mt-11 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/60"
                        >
                            {[
                                [ShieldAlert, 'Read-only AI advisor'],
                                [Activity,    'Real-time WebSocket alerts'],
                                [Zap,         '4-stage scan pipeline'],
                            ].map(([Icon, label]) => (
                                <li key={label} className="flex items-center gap-2">
                                    <span className="grid place-items-center h-6 w-6 rounded-md bg-cyber-accent/10 ring-1 ring-cyber-accent/25">
                                        <Icon className="h-3.5 w-3.5 text-cyber-accent" />
                                    </span>
                                    {label}
                                </li>
                            ))}
                        </motion.ul>
                    </div>

                    <motion.div variants={staggerItem} className="lg:col-span-5 relative">
                        <HeroMockup />
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}

const FEED = [
    { sev: 'crit', text: 'SMB EternalBlue on 10.0.0.14',  color: 'bg-cyber-critical/15 text-cyber-critical ring-cyber-critical/30' },
    { sev: 'high', text: 'Redis open, no AUTH · db-cache', color: 'bg-orange-500/15 text-orange-400 ring-orange-500/30' },
    { sev: 'med',  text: 'Outdated nginx 1.18 on web-01', color: 'bg-cyber-medium/15 text-cyber-medium ring-cyber-medium/30' },
    { sev: 'low',  text: 'Self-signed cert on api-02',    color: 'bg-cyber-accent/10 text-cyber-accent ring-cyber-accent/30' },
];

/** Dashboard mockup with a 3D cursor tilt, a radar sweep and a live alert feed. */
function HeroMockup() {
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const rotX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 140, damping: 18 });
    const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 140, damping: 18 });

    const onMove = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
    };
    const onLeave = () => { mx.set(0); my.set(0); };

    const risk   = useCountUp(72, { duration: 1600 });
    const cves   = useCountUp(14, { duration: 1400 });
    const assets = useCountUp(38, { duration: 1500 });

    // Alerts "arrive" one by one, then loop.
    const [shown, setShown] = useState(1);
    useEffect(() => {
        const t = setInterval(() => setShown((n) => (n >= FEED.length ? 1 : n + 1)), 1700);
        return () => clearInterval(t);
    }, []);

    return (
        <div style={{ perspective: 1200 }} onMouseMove={onMove} onMouseLeave={onLeave}>
            {/* floating chips */}
            <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-5 -left-4 z-20 hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl glass-pro"
            >
                <CheckCircle2 className="h-4 w-4 text-cyber-safe" />
                <span className="text-xs font-semibold text-white/90">Scan completed · 38 hosts</span>
            </motion.div>
            <motion.div
                animate={{ y: [0, 9, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                className="absolute -bottom-6 -right-3 z-20 hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl glass-pro"
            >
                <Radar className="h-4 w-4 text-cyber-accent animate-spin-slow" />
                <span className="text-xs font-semibold text-white/90">Risk engine · live</span>
            </motion.div>

            <motion.div
                style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
                className="relative glass-pro border-spin overflow-hidden"
            >
                {/* Top bar */}
                <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
                    <span className="ml-auto flex items-center gap-2 text-[11px] text-white/50 font-mono">
                        <span className="live-dot" /> osc // core node
                    </span>
                </div>

                <div className="p-5 space-y-4 relative">
                    {/* radar scan line */}
                    <div
                        className="pointer-events-none absolute left-0 right-0 h-16 animate-scan-line"
                        style={{ background: 'linear-gradient(180deg, transparent, rgba(0,240,255,0.10), transparent)' }}
                    />

                    <div className="grid grid-cols-3 gap-3">
                        {[
                            { label: 'Risk Score', val: risk,   color: 'text-cyber-medium' },
                            { label: 'Open CVEs',  val: cves,   color: 'text-cyber-critical' },
                            { label: 'Assets',     val: assets, color: 'text-cyber-accent' },
                        ].map((s) => (
                            <div key={s.label} className="rounded-xl bg-white/[0.035] ring-1 ring-white/[0.07] p-3">
                                <div className="text-[10px] uppercase tracking-wider text-white/45">{s.label}</div>
                                <div className={`text-2xl font-display font-extrabold tabular-nums ${s.color}`}>{s.val}</div>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-xl bg-white/[0.025] ring-1 ring-white/[0.06] p-3">
                        <div className="text-[10px] uppercase tracking-wider text-white/45 mb-2">Risk over time</div>
                        <div className="flex items-end gap-1.5 h-20">
                            {[40, 60, 45, 70, 55, 80, 65, 90, 75, 60, 85, 72].map((h, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ height: 0 }}
                                    animate={{ height: `${h}%` }}
                                    transition={{ duration: 0.7, delay: 0.5 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                                    className="flex-1 rounded-sm bg-gradient-to-t from-cyber-accent/30 to-cyber-accent"
                                    style={{ boxShadow: '0 0 10px rgba(0,240,255,0.25)' }}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2 min-h-[156px]">
                        <AnimatePresence initial={false}>
                            {FEED.slice(0, shown).map((a) => (
                                <motion.div
                                    key={a.text}
                                    layout
                                    initial={{ opacity: 0, x: -14, height: 0 }}
                                    animate={{ opacity: 1, x: 0, height: 'auto' }}
                                    exit={{ opacity: 0, x: 14, height: 0 }}
                                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                    className="flex items-center gap-3 rounded-lg bg-white/[0.03] ring-1 ring-white/[0.06] px-3 py-2"
                                >
                                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ring-1 ${a.color}`}>{a.sev}</span>
                                    <span className="text-xs text-white/80 font-mono truncate">{a.text}</span>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
