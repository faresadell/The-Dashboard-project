import { useState } from 'react';
import { ChevronUp, Layers } from 'lucide-react';

// Kept in sync with SEVERITY in NetworkTopology.jsx. Duplicated by value
// (not import) to keep this presentational component free of topology
// internals — if you add a tier there, mirror it here.
const LEGEND_ITEMS = [
    { tier: 'hub',      color: '#22d3ee', label: 'Gateway / Subnet',   shape: 'circle' },
    { tier: 'critical', color: '#f43f5e', label: 'Critical',           shape: 'square', pulse: true },
    { tier: 'high',     color: '#fb923c', label: 'High',               shape: 'square', pulse: true },
    { tier: 'medium',   color: '#fbbf24', label: 'Medium',             shape: 'square' },
    { tier: 'low',      color: '#38bdf8', label: 'Low',                shape: 'square' },
    { tier: 'secure',   color: '#34d399', label: 'Secure',             shape: 'badge' },
    { tier: 'offline',  color: '#6b7280', label: 'Offline',            shape: 'square', dashed: true },
    { tier: 'unknown',  color: '#7a8a9a', label: 'Unscanned',          shape: 'square' },
];

const TopologyLegend = ({ className = '', counts = null, variant = 'panel' }) => {
    // Pinned and expanded by default — analysts asked for the legend to be
    // visible at all times rather than hidden behind a hover affordance.
    const [open, setOpen] = useState(true);

    // Horizontal strip: same information, always visible, but it sits above the
    // canvas instead of covering a quarter of the graph.
    if (variant === 'bar') {
        return (
            <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${className}`}>
                {LEGEND_ITEMS.map(({ tier, color, label, shape, dashed }) => {
                    const count = counts && counts[tier] != null ? counts[tier] : null;
                    return (
                        <span key={label} className="inline-flex items-center gap-1.5">
                            <span
                                style={{
                                    width: 8, height: 8, flexShrink: 0,
                                    borderRadius: shape === 'circle' ? '50%' : shape === 'badge' ? '50%' : 2,
                                    background: dashed ? 'transparent' : color,
                                    border: dashed ? `1px dashed ${color}` : 'none',
                                    display: 'inline-block',
                                }}
                            />
                            <span style={{ fontSize: 9.5, fontWeight: 800, color: '#9fb2c4', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                                {label}
                            </span>
                            {count != null && count > 0 && (
                                <span style={{ fontSize: 9.5, fontWeight: 900, color }}>{count}</span>
                            )}
                        </span>
                    );
                })}
            </div>
        );
    }

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                title="Show legend"
                className={className}
                style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    background: 'rgba(4,14,22,0.92)',
                    border: '1px solid rgba(34,211,238,0.25)',
                    borderRadius: 8, padding: '4px 8px',
                    color: '#22d3ee', cursor: 'pointer',
                    fontSize: 9, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.18em',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.55)',
                }}
            >
                <Layers size={11} />
                Legend
            </button>
        );
    }

    return (
        <div
            className={`topology-legend ${className}`}
            style={{
                position: 'relative',
                background: 'rgba(8,18,24,0.92)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 10,
                backdropFilter: 'blur(8px)',
                padding: '12px 16px',
                width: 228,
                boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: 10.5, fontWeight: 900, color: '#22d3ee', textTransform: 'uppercase', letterSpacing: '0.22em' }}>
                    Legend
                </span>
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    title="Collapse legend"
                    style={{
                        background: 'transparent', border: 'none', color: '#5a6a7a',
                        cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center',
                    }}
                >
                    <ChevronUp size={12} />
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {LEGEND_ITEMS.map(({ tier, color, label, shape, pulse, dashed }) => {
                    const count = counts && counts[tier] != null ? counts[tier] : null;
                    return (
                        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                            {shape === 'badge' ? (
                                <span style={{
                                    width: 12, height: 12, borderRadius: '50%', flexShrink: 0,
                                    background: color,
                                    boxShadow: 'none',
                                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#022e1a', fontSize: 8, fontWeight: 900, lineHeight: 1,
                                }}>✓</span>
                            ) : shape === 'circle' ? (
                                <span style={{
                                    width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                                    background: color,
                                    boxShadow: 'none',
                                    display: 'inline-block',
                                }} />
                            ) : (
                                <span style={{
                                    width: 10, height: 10, borderRadius: 3, flexShrink: 0,
                                    background: dashed ? 'transparent' : color,
                                    border: dashed ? `1px dashed ${color}` : 'none',
                                    boxShadow: 'none',
                                    display: 'inline-block',
                                    animation: pulse ? 'pulse 1.2s infinite' : undefined,
                                }} />
                            )}
                            <span style={{ fontSize: 11.5, fontWeight: 700, color: '#dbe5f2', textTransform: 'uppercase', letterSpacing: '0.05em', flex: 1 }}>
                                {label}
                            </span>
                            {count != null && count > 0 && (
                                <span style={{
                                    fontSize: 10.5, fontWeight: 900, color,
                                    background: `${color}1a`, border: `1px solid ${color}44`,
                                    padding: '1px 6px', borderRadius: 10, minWidth: 18, textAlign: 'center',
                                }}>
                                    {count}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>

            <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(34,211,238,0.12)' }}>
                <p style={{ fontSize: 10, color: '#8696aa', lineHeight: 1.6, margin: 0 }}>
                    Hover nodes for details<br />
                    Scroll to zoom · Drag to pan
                </p>
            </div>
        </div>
    );
};

export default TopologyLegend;
