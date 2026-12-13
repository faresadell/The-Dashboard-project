import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft, SearchX } from 'lucide-react';
import AuroraBackground from '../components/ui/AuroraBackground';
import { stagger, staggerItem } from '../lib/motion';

export default function NotFoundPage() {
    const navigate = useNavigate();
    useEffect(() => {
        const prev = document.title;
        document.title = '404 — Vigil';
        return () => { document.title = prev; };
    }, []);

    return (
        <div className="relative min-h-screen grid place-items-center overflow-hidden text-white px-6" style={{ background: '#060d12' }}>
            <AuroraBackground />
            <motion.div
                variants={stagger(0.05, 0.1)}
                initial="initial"
                animate="animate"
                className="relative z-10 text-center max-w-lg"
            >
                <motion.div variants={staggerItem} className="mx-auto mb-6 grid place-items-center h-16 w-16 rounded-2xl glass-pro">
                    <SearchX className="h-8 w-8 text-cyber-accent" />
                </motion.div>
                <motion.h1
                    variants={staggerItem}
                    className="font-semibold text-white/15 leading-none tracking-tight"
                    style={{ fontSize: 'clamp(88px, 20vw, 160px)' }}
                >
                    404
                </motion.h1>
                <motion.p variants={staggerItem} className="mt-4 text-xl font-semibold">
                    This route isn't on the network map.
                </motion.p>
                <motion.p variants={staggerItem} className="mt-2 text-white/55">
                    The page you're looking for doesn't exist or was moved.
                </motion.p>
                <motion.div variants={staggerItem} className="mt-9 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => navigate(-1)} className="btn-ghost">
                        <ArrowLeft className="h-4 w-4" /> Go back
                    </button>
                    <Link to="/" className="btn-primary">
                        <Home className="h-4 w-4" /> Home
                    </Link>
                </motion.div>
            </motion.div>
        </div>
    );
}
