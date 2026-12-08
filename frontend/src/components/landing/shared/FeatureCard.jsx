import React from 'react';
import SpotlightCard from '../../ui/SpotlightCard';

const ACCENTS = {
    teal:  '77,189,177',
    cyan:  '0,240,255',
    amber: '255,170,0',
    red:   '255,0,85',
    green: '0,255,136',
};

export default function FeatureCard({ icon: Icon, title, description, accent = 'teal' }) {
    const rgb = ACCENTS[accent] || ACCENTS.teal;
    return (
        <SpotlightCard accent={rgb} className="group p-6 h-full overflow-hidden">
            <div
                className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-60 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(circle, rgba(${rgb},0.22), transparent 70%)` }}
            />
            {Icon ? (
                <div
                    className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
                    style={{ background: `rgba(${rgb},0.12)`, border: `1px solid rgba(${rgb},0.35)`, boxShadow: `0 0 24px -6px rgba(${rgb},0.55)` }}
                >
                    <Icon className="h-5 w-5" style={{ color: `rgb(${rgb})` }} aria-hidden="true" />
                </div>
            ) : null}
            <h3 className="text-white font-display text-lg font-semibold mb-2">{title}</h3>
            <p className="text-white/65 text-sm leading-relaxed">{description}</p>
        </SpotlightCard>
    );
}
