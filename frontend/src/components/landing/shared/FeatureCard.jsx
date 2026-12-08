import React from 'react';
import SpotlightCard from '../../ui/SpotlightCard';

export default function FeatureCard({ icon: Icon, title, description }) {
    return (
        <SpotlightCard className="p-6 h-full">
            {Icon ? (
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
            ) : null}
            <h3 className="text-white text-base font-semibold mb-1.5 tracking-normal">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
        </SpotlightCard>
    );
}
