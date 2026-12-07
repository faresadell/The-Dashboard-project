import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { Shield, Lock, User, Loader2, AlertTriangle, ArrowLeft, Eye, EyeOff, ArrowRight, Radar, Network, FileCheck2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { stagger, staggerItem } from '../lib/motion';
import AuroraBackground from '../components/ui/AuroraBackground';

const HIGHLIGHTS = [
    { icon: Radar,      title: '4-stage deterministic pipeline', text: 'Recon → Attack → Validation → Risk scoring.' },
    { icon: Network,    title: 'Live attack-surface topology',   text: 'Every asset, every exposure, in real time.' },
    { icon: FileCheck2, title: 'Signed, audit-ready reports',    text: 'Cryptographically signed PDF / JSON exports.' },
];

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw]     = useState(false);
    const [capsOn, setCapsOn]     = useState(false);
    const [error, setError]       = useState('');
    const [loading, setLoading]   = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const apiUrl = import.meta.env.VITE_API_URL || 'https://localhost/api/v1';
            const response = await fetch(`${apiUrl}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: username, password })
            });
            const data = await response.json();
            if (response.ok) {
                login(data.access_token, data.email ?? username, data.role, data.user_id ?? null);
                if (data.force_password_change) {
                    alert('You must change your password on first login. Please update it in your profile settings.');
                }
                navigate('/dashboard/overview');
            } else {
                setError(data.detail || data.message || 'Authentication failed');
            }
        } catch {
            setError('Network error — is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden text-white" style={{ background: '#060d12' }}>
            <AuroraBackground />

            <Link
                to="/"
                className="absolute top-6 left-6 z-30 flex items-center gap-2 px-3.5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-200/90 glass-pro hover:text-white hover:-translate-x-0.5 transition-all"
            >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to home
            </Link>

            <div className="relative z-10 min-h-screen grid lg:grid-cols-2">
                {/* ── Brand / pitch panel (desktop only) ───────────────────── */}
                <motion.aside
                    variants={stagger(0.1, 0.12)}
                    initial="initial"
                    animate="animate"
                    className="hidden lg:flex flex-col justify-center px-16 xl:px-24"
                >
                    <motion.div variants={staggerItem} className="eyebrow mb-5">Orchestration Security Center</motion.div>
                    <motion.h1
                        variants={staggerItem}
                        className="font-display font-extrabold leading-[1.05] tracking-tight"
                        style={{ fontSize: 'clamp(40px, 4.4vw, 64px)' }}
                    >
                        Your SOC,<br /><span className="text-gradient">without the SOC.</span>
                    </motion.h1>
                    <motion.p variants={staggerItem} className="mt-6 text-lg text-white/65 max-w-md leading-relaxed">
                        Sign in to see what your network is really exposing — prioritised, explained and ready to fix.
                    </motion.p>

                    <ul className="mt-12 space-y-5 max-w-md">
                        {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
                            <motion.li key={title} variants={staggerItem} className="flex items-start gap-4">
                                <span className="grid place-items-center h-11 w-11 shrink-0 rounded-xl glass-pro">
                                    <Icon className="h-5 w-5 text-cyber-accent" />
                                </span>
                                <span>
                                    <span className="block font-semibold text-white">{title}</span>
                                    <span className="block text-sm text-white/55">{text}</span>
                                </span>
                            </motion.li>
                        ))}
                    </ul>
                </motion.aside>

                {/* ── Form panel ───────────────────────────────────────────── */}
                <div className="flex items-center justify-center px-5 py-20">
                    <motion.div
                        variants={stagger(0.08, 0.1)}
                        initial="initial"
                        animate="animate"
                        className="relative w-full max-w-md"
                    >
                        <motion.div
                            variants={staggerItem}
                            {...(error ? { animate: { x: [0, -9, 9, -6, 6, 0], opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.45 } } : {})}
                            className="glass-pro border-spin p-8 sm:p-10"
                            style={{ boxShadow: '0 40px 100px -30px rgba(0,0,0,0.8), 0 0 80px -30px rgba(0,240,255,0.35)' }}
                        >
                            <div className="flex flex-col items-center mb-8">
                                <motion.div
                                    initial={{ scale: 0.5, rotate: -40, opacity: 0 }}
                                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                    transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}
                                    whileHover={{ rotate: 8, scale: 1.08 }}
                                    className="grid place-items-center w-16 h-16 rounded-2xl mb-5"
                                    style={{
                                        background: 'linear-gradient(135deg, rgba(0,240,255,0.25), rgba(77,189,177,0.08))',
                                        border: '1px solid rgba(0,240,255,0.4)',
                                        boxShadow: '0 0 40px rgba(0,240,255,0.35), inset 0 1px 0 rgba(255,255,255,0.15)',
                                    }}
                                >
                                    <Shield className="w-8 h-8 text-cyber-accent" />
                                </motion.div>
                                <h2 className="font-display text-3xl font-extrabold tracking-tight">Welcome back</h2>
                                <p className="mt-1.5 text-sm text-white/55">Sign in to the control center</p>
                            </div>

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        role="alert"
                                        initial={{ opacity: 0, y: -6, height: 0 }}
                                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                                        exit={{ opacity: 0, y: -6, height: 0 }}
                                        transition={{ duration: 0.25 }}
                                        className="flex items-center gap-2.5 rounded-xl px-4 py-3 mb-5 text-sm overflow-hidden"
                                        style={{ background: 'rgba(255,45,111,0.1)', border: '1px solid rgba(255,45,111,0.35)', color: '#ff8fb0' }}
                                    >
                                        <AlertTriangle className="w-4 h-4 shrink-0" />
                                        {error}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
                                <div>
                                    <label htmlFor="login-user" className="block text-xs font-semibold text-white/70 mb-2">
                                        Username or email
                                    </label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 pointer-events-none" />
                                        <input
                                            id="login-user"
                                            type="text"
                                            value={username}
                                            onChange={e => setUsername(e.target.value)}
                                            required
                                            autoComplete="username"
                                            autoFocus
                                            placeholder="you@company.com"
                                            className="field"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="login-pass" className="block text-xs font-semibold text-white/70 mb-2">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/35 pointer-events-none" />
                                        <input
                                            id="login-pass"
                                            type={showPw ? 'text' : 'password'}
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            onKeyUp={e => setCapsOn(e.getModifierState?.('CapsLock') ?? false)}
                                            required
                                            autoComplete="current-password"
                                            placeholder="••••••••••••"
                                            className="field pr-12"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPw(v => !v)}
                                            aria-label={showPw ? 'Hide password' : 'Show password'}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-white/40 hover:text-cyan-300 hover:bg-white/5 transition-colors"
                                        >
                                            {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    <AnimatePresence>
                                        {capsOn && (
                                            <motion.p
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="mt-2 text-xs text-amber-300/90 flex items-center gap-1.5 overflow-hidden"
                                            >
                                                <AlertTriangle className="w-3 h-3" /> Caps Lock is on
                                            </motion.p>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <motion.button
                                    type="submit"
                                    disabled={loading}
                                    whileTap={!loading ? { scale: 0.97 } : undefined}
                                    className="btn-primary w-full mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    <AnimatePresence mode="wait" initial={false}>
                                        {loading ? (
                                            <motion.span key="loading" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="flex items-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin" /> Authenticating…
                                            </motion.span>
                                        ) : (
                                            <motion.span key="idle" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="flex items-center gap-2">
                                                Access system <ArrowRight className="w-4 h-4" />
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </motion.button>
                            </form>

                            <div className="mt-7 pt-6 border-t border-white/[0.07] text-center">
                                <p className="text-sm text-white/55">
                                    Need an account?{' '}
                                    <Link to="/signup" className="font-semibold text-cyber-accent hover:text-white transition-colors">
                                        Create one
                                    </Link>
                                </p>
                            </div>
                        </motion.div>

                        <motion.div variants={staggerItem} className="mt-6 text-center space-y-1">
                            <p className="text-[11px] uppercase tracking-[0.25em] text-white/40 font-semibold">
                                Authorized personnel only
                            </p>
                            <p className="text-[11px] text-white/30 font-mono">
                                All actions are logged and monitored
                            </p>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
