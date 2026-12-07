import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Bug, Monitor, Zap, AlertTriangle, Wrench } from 'lucide-react';
import { useRealTime } from '../../context/RealTimeContext';
import useCountUp from '../../hooks/useCountUp';
import { stagger } from '../../lib/motion';
import SpotlightCard from '../ui/SpotlightCard';

const SEV_COLORS = {
    CRITICAL: '#ff0055',
    HIGH:     '#ff6a00',
    MEDIUM:   '#ffaa00',
    LOW:      '#00ffff',
    INFO:     '#888888',
};

// SLA windows for vulnerability remediation, in hours. Mirrors the
// backend SLA policy in app/api/v1/endpoints/dashboard.py — kept here
// so the SLA Overdue card can surface the policy in its hover tooltip.
const SLA_WINDOWS_HOURS = {
    CRITICAL: 24,
    HIGH:     72,
    MEDIUM:   168,
    LOW:      336,
};

// "#rrggbb" -> "r,g,b" so the spotlight can tint itself per-card
const hexToRgb = (hex = '#00f0ff') => {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return Number.isNaN(n) ? '0,240,255' : `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

const KPICard = ({ title, value, sub, icon, color, bar, barSegments, pulse, badge, footer, tooltip }) => {
    const animValue = useCountUp(typeof value === 'number' ? value : 0, { duration: 1100 });
    const rgb = hexToRgb(color);

    return (
        <SpotlightCard
            accent={rgb}
            title={tooltip}
            className="overflow-hidden p-4 flex flex-col gap-3 cursor-default"
            style={{ boxShadow: `0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -22px rgba(${rgb},0.45)` }}
        >
            {/* soft corner glow in the card's own colour */}
            <div
                className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full"
                style={{ background: `radial-gradient(circle, rgba(${rgb},0.28), transparent 70%)`, filter: 'blur(8px)' }}
            />

            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400 truncate">{title}</span>
                    {badge}
                </div>
                <span
                    className="grid place-items-center h-7 w-7 rounded-lg shrink-0"
                    style={{ color, background: `rgba(${rgb},0.12)`, border: `1px solid rgba(${rgb},0.28)` }}
                >
                    {React.cloneElement(icon, { className: 'h-3.5 w-3.5' })}
                </span>
            </div>

            <div className="flex items-baseline gap-2">
                <span
                    className={`font-display text-[28px] font-extrabold leading-none tabular-nums ${pulse ? 'animate-pulse' : ''}`}
                    style={{
                        color: typeof value === 'string' ? color : '#fff',
                        textShadow: `0 0 28px rgba(${rgb},0.45)`,
                    }}
                >
                    {typeof value === 'string' ? value : animValue}
                </span>
                {sub && (
                    <span className="text-[10px] text-gray-500 font-mono uppercase tracking-wider">{sub}</span>
                )}
            </div>

            {bar !== undefined && (
                <div
                    className="h-1.5 w-full rounded-full overflow-hidden"
                    style={{ background: 'rgba(255,255,255,0.06)' }}
                >
                    {barSegments ? (
                        <div className="flex h-full gap-px">
                            {barSegments.map(({ pct, c }, i) =>
                                pct > 0 ? (
                                    <motion.div
                                        key={i}
                                        initial={{ width: 0 }}
                                        animate={{ width: `${pct}%` }}
                                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.07 }}
                                        className="h-full first:rounded-l-full last:rounded-r-full"
                                        style={{ background: c, boxShadow: `0 0 10px ${c}80` }}
                                    />
                                ) : null
                            )}
                        </div>
                    ) : (
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${bar}%` }}
                            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                            className="h-full rounded-full"
                            style={{ background: `linear-gradient(90deg, rgba(${rgb},0.35), ${color})`, boxShadow: `0 0 12px rgba(${rgb},0.6)` }}
                        />
                    )}
                </div>
            )}

            {footer && <div className="mt-1">{footer}</div>}
        </SpotlightCard>
    );
};


/**
 * StatCards — 4-card KPI grid.
 * Severity counts are read directly from realTime.kpi.counts so they update
 * live via WebSocket without needing to parse latestScan.vulnerabilities[].
 */
const StatCards = ({ latestScan, isScanning }) => {
    const { state: realTime } = useRealTime();

    // Health / risk — prefer live KPI, fall back to latestScan
    const riskScore   = realTime.kpi.overall_score ?? latestScan?.risk_score ?? 0;
    const healthScore = Math.round(realTime.kpi.health_score ?? (100 - riskScore));

    const counts = realTime.kpi.counts || {};
    const { critical = 0, high = 0, medium = 0, low = 0 } = counts;
    // Actionable vulnerability count — INFO findings are excluded since
    // they're advisory noise, not exploitable vulnerabilities.
    const vulnCount = critical + high + medium + low;

    // Assets — prefer live KPI
    const assetCount = realTime.kpi.total_assets ?? latestScan?.assets?.length ?? 0;

    // Overdue findings (SLA breaches)
    const overdueCount = realTime.kpi.overdue_findings ?? 0;

    // In-progress vulnerabilities
    const inProgressCount = realTime.kpi.in_progress_count ?? 0;

    // Severity bar segments (proportional) — mirrors vulnCount, INFO excluded.
    const sevSegments = vulnCount > 0
        ? [
            { pct: (critical / vulnCount) * 100, c: SEV_COLORS.CRITICAL },
            { pct: (high     / vulnCount) * 100, c: SEV_COLORS.HIGH     },
            { pct: (medium   / vulnCount) * 100, c: SEV_COLORS.MEDIUM   },
            { pct: (low      / vulnCount) * 100, c: SEV_COLORS.LOW      },
          ]
        : undefined;

    // Engine status
    let engineStatus = 'IDLE', engineColor = '#64748b';
    if (isScanning)                                { engineStatus = 'RUN';  engineColor = '#00ffff'; }
    else if (latestScan?.status === 'completed')   { engineStatus = 'OK';   engineColor = '#00ff88'; }
    else if (latestScan?.status === 'failed')      { engineStatus = 'FAIL'; engineColor = '#ff0055'; }

    const slaColor = overdueCount > 0 ? '#ff0055' : '#00ff88';

    return (
        <motion.div
            variants={stagger(0.05, 0.06)}
            initial="initial"
            animate="animate"
            className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-5"
        >
            <KPICard
                title="Security Health"
                value={healthScore}
                sub="/ 100"
                icon={<ShieldCheck />}
                color="#00ff88"
                bar={healthScore}
            />
            <KPICard
                title="Vulnerabilities"
                value={vulnCount}
                sub="Found"
                icon={<Bug />}
                color={vulnCount === 0 ? '#00ff88' : vulnCount > 5 ? '#ff0055' : '#ffaa00'}
                bar={vulnCount > 0 ? 100 : 0}
                barSegments={sevSegments}
            />
            <KPICard
                title="In Progress"
                value={inProgressCount}
                sub={inProgressCount === 1 ? 'Being fixed' : 'Being fixed'}
                icon={<Wrench />}
                color={inProgressCount > 0 ? '#a78bfa' : '#374151'}
                bar={inProgressCount > 0 ? 100 : 0}
            />
            <KPICard
                title="SLA Overdue"
                value={overdueCount}
                sub={overdueCount > 0 ? 'Needs attention' : 'All on track'}
                icon={<AlertTriangle />}
                color={slaColor}
                bar={overdueCount > 0 ? 100 : 0}
                pulse={overdueCount > 0}
                tooltip={`SLA windows · Critical ${SLA_WINDOWS_HOURS.CRITICAL}h · High ${SLA_WINDOWS_HOURS.HIGH}h · Medium ${SLA_WINDOWS_HOURS.MEDIUM}h · Low ${SLA_WINDOWS_HOURS.LOW}h`}
            />
            <KPICard
                title="Assets"
                value={assetCount}
                sub="Hosts"
                icon={<Monitor />}
                color="#00ffff"
                bar={Math.min(assetCount * 5, 100)}
            />
            <KPICard
                title="Status"
                value={engineStatus}
                sub="System"
                icon={<Zap />}
                color={engineColor}
                bar={isScanning ? 70 : undefined}
                pulse={isScanning}
            />
        </motion.div>
    );
};

export default StatCards;
