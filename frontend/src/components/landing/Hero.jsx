import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, PlayCircle, LayoutDashboard } from 'lucide-react';
import GradientButton from './shared/GradientButton';
import { stagger, staggerItem } from '../../lib/motion';
import { useAuth } from '../../hooks/useAuth';

const FEED = [
    { sev: 'Critical', text: 'SMB EternalBlue (MS17-010) on 10.0.0.14', color: 'text-rose-400 bg-rose-400/10' },
    { sev: 'High',     text: 'Redis exposed without AUTH on db-cache',  color: 'text-orange-400 bg-orange-400/10' },
    { sev: 'Medium',   text: 'Outdated nginx 1.18 on web-01',           color: 'text-amber-300 bg-amber-300/10' },
    { sev: 'Low',      text: 'Self-signed certificate on api-02',       color: 'text-sky-300 bg-sky-300/10' },
];
const BARS = [40, 60, 45, 70, 55, 80, 65, 90, 75, 60, 85, 72];

export default function Hero() {
    const { user } = useAuth();
    return (
        <section className="relative pt-32 pb-20 md:pt-40 md:pb-28">
            <div className="relative mx-auto max-w-7xl px-6 md:px-10">
                <motion.div
                    variants={stagger(0.02, 0.07)}
                    initial="initial"
                    animate="animate"
                    className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center"
                >
                    <div className="lg:col-span-6">
                        <motion.p variants={staggerItem} className="eyebrow mb-5">
                            Exposure management for SMEs
                        </motion.p>

                        <motion.h1
                            variants={staggerItem}
                            className="text-white text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] font-semibold tracking-tight"
                        >
                            Know what attackers can see before they do.
                        </motion.h1>

                        <motion.p variants={staggerItem} className="mt-6 text-slate-300 text-lg leading-relaxed max-w-xl">
                            Vigil chains Nmap, Nuclei and OpenVAS into one deterministic pipeline and turns
                            thousands of raw findings into a short, prioritised list of fixes — without
                            standing up a SOC.
                        </motion.p>

                        <motion.div variants={staggerItem} className="mt-8 flex flex-wrap items-center gap-3">
                            {user ? (
                                <GradientButton to="/dashboard/overview" variant="primary" size="lg" icon={LayoutDashboard}>
                                    Open dashboard
                                </GradientButton>
                            ) : (
                                <GradientButton to="/signup" variant="primary" size="lg" icon={ArrowRight}>
                                    Get started
                                </GradientButton>
                            )}
                            <GradientButton href="#how-it-works" variant="secondary" size="lg" icon={PlayCircle}>
                                How it works
                            </GradientButton>
                        </motion.div>

                        <motion.dl variants={staggerItem} className="mt-12 grid grid-cols-3 gap-6 max-w-md border-t border-white/10 pt-6">
                            {[['4', 'scan stages'], ['3', 'engines chained'], ['< 5 min', 'to first report']].map(([v, l]) => (
                                <div key={l}>
                                    <dt className="text-2xl font-semibold text-white tabular-nums">{v}</dt>
                                    <dd className="text-xs text-slate-400 mt-0.5">{l}</dd>
                                </div>
                            ))}
                        </motion.dl>
                    </div>

                    <motion.div variants={staggerItem} className="lg:col-span-6">
                        <ProductPreview />
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}

/** Static product preview — illustrative sample data, clearly labelled. */
function ProductPreview() {
    return (
        <figure className="glass-pro overflow-hidden" aria-label="Product preview with sample data">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.07] bg-white/[0.02]">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="ml-3 text-[11px] text-slate-400 font-mono">Security Operations</span>
                <span className="ml-auto text-[10px] uppercase tracking-wider text-slate-500">Sample data</span>
            </div>

            <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-3">
                    {[['Risk score', '72', 'text-amber-300'], ['Open findings', '14', 'text-rose-400'], ['Assets', '38', 'text-slate-100']].map(([l, v, c]) => (
                        <div key={l} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
                            <div className="text-[11px] text-slate-400">{l}</div>
                            <div className={`text-2xl font-semibold tabular-nums mt-1 ${c}`}>{v}</div>
                        </div>
                    ))}
                </div>

                <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
                    <div className="text-[11px] text-slate-400 mb-2">Risk over the last 12 scans</div>
                    <div className="flex items-end gap-1.5 h-20">
                        {BARS.map((h, i) => (
                            <motion.div
                                key={i}
                                initial={{ height: 0 }}
                                animate={{ height: `${h}%` }}
                                transition={{ duration: 0.5, delay: 0.3 + i * 0.03, ease: [0.2, 0.8, 0.2, 1] }}
                                className="flex-1 rounded-sm bg-cyan-400/70"
                            />
                        ))}
                    </div>
                </div>

                <ul className="space-y-2">
                    {FEED.map((a) => (
                        <li key={a.text} className="flex items-center gap-3 rounded-lg border border-white/[0.06] px-3 py-2">
                            <span className={`text-[11px] font-medium px-2 py-0.5 rounded ${a.color}`}>{a.sev}</span>
                            <span className="text-xs text-slate-300 truncate">{a.text}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </figure>
    );
}
