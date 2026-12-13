import React, { useEffect } from 'react';
import AuroraBackground from '../components/ui/AuroraBackground';
import LandingNavbar from '../components/landing/LandingNavbar';
import Hero from '../components/landing/Hero';
import TrustStrip from '../components/landing/TrustStrip';
import ProblemSection from '../components/landing/ProblemSection';
import FeaturesGrid from '../components/landing/FeaturesGrid';
import HowItWorks from '../components/landing/HowItWorks';
import DashboardPreview from '../components/landing/DashboardPreview';
import StatsBar from '../components/landing/StatsBar';
import UseCases from '../components/landing/UseCases';
import FAQAccordion from '../components/landing/FAQAccordion';
import FinalCTA from '../components/landing/FinalCTA';
import LandingFooter from '../components/landing/LandingFooter';

export default function LandingPage() {
    useEffect(() => {
        const prev = document.title;
        document.title = 'Vigil — AI Security Operations for SMEs';
        return () => { document.title = prev; };
    }, []);

    return (
        <div className="relative min-h-screen bg-cyber-bg text-white overflow-x-hidden">
            <AuroraBackground />
            <a href="#main" className="skip-link">Skip to content</a>
            <LandingNavbar />
            <main id="main" className="relative z-10">
                <Hero />
                <TrustStrip />
                <ProblemSection />
                <FeaturesGrid />
                <HowItWorks />
                <DashboardPreview />
                <StatsBar />
                <UseCases />
                <FAQAccordion />
                <FinalCTA />
            </main>
            <div className="relative z-10"><LandingFooter /></div>
        </div>
    );
}
