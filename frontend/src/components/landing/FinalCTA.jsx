import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, LayoutDashboard } from 'lucide-react';
import GradientButton from './shared/GradientButton';
import { useAuth } from '../../hooks/useAuth';

export default function FinalCTA() {
    const { user } = useAuth();
    return (
        <section className="relative py-24 md:py-32">
            <div className="mx-auto max-w-5xl px-6 md:px-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="relative rounded-2xl border border-white/10 overflow-hidden p-10 md:p-16 text-center"
                    style={{
                        background:
                            '#10222b',
                    }}
                >

                    <div className="relative">
                        <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-cyber-accent/10 ring-1 ring-cyber-accent/40 mb-6">
                            <Shield className="h-6 w-6 text-cyber-accent" />
                        </div>
                        <h2 className="font-display text-white text-3xl md:text-5xl font-bold leading-tight tracking-tight">
                            {user ? (
                                <>
                                    Welcome back.
                                    <br />
                                    <span className="text-cyan-400">
                                        Ready to keep watching?
                                    </span>
                                </>
                            ) : (
                                <>
                                    Ready to see your network's
                                    <br />
                                    <span className="text-cyan-400">
                                        hidden risks?
                                    </span>
                                </>
                            )}
                        </h2>
                        <p className="mt-5 text-white/65 text-lg max-w-xl mx-auto">
                            {user
                                ? 'Jump back into the dashboard to review the latest findings.'
                                : 'Spin up the lab in five minutes. No credit card, no commitments.'}
                        </p>
                        <div className="mt-8 flex flex-wrap justify-center gap-4">
                            {user ? (
                                <GradientButton to="/dashboard/overview" variant="primary" size="lg" icon={LayoutDashboard}>
                                    Open dashboard
                                </GradientButton>
                            ) : (
                                <>
                                    <GradientButton to="/signup" variant="primary" size="lg" icon={ArrowRight}>
                                        Start free
                                    </GradientButton>
                                    <GradientButton to="/login" variant="secondary" size="lg">
                                        Sign in
                                    </GradientButton>
                                </>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}
