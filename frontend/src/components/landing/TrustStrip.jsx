import React from 'react';

const TOOLS = ['Nmap', 'Nuclei', 'OpenVAS', 'Wazuh', 'Elasticsearch', 'FastAPI', 'React', 'Redis', 'Celery', 'PostgreSQL', 'Docker', 'n8n'];

export default function TrustStrip() {
    return (
        <section className="relative border-y border-white/5 bg-white/[0.015] py-10" aria-label="Technology stack">
            <p className="text-center text-xs uppercase tracking-[0.2em] text-white/45 mb-7 px-6">
                Powered by trusted open-source security tooling
            </p>
            <div className="marquee" role="presentation">
                {/* Track is duplicated so the loop is seamless (-100% translate) */}
                {[0, 1].map((n) => (
                    <div key={n} className="marquee__track" aria-hidden={n === 1}>
                        {TOOLS.map((t) => (
                            <span
                                key={`${n}-${t}`}
                                className="font-mono text-white/45 hover:text-cyber-accent transition-colors text-base md:text-lg tracking-wide whitespace-nowrap"
                            >
                                {t}
                            </span>
                        ))}
                    </div>
                ))}
            </div>
        </section>
    );
}
