import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import HumanVsAI from '@/components/HumanVsAI';
import Features from '@/components/Features';
import AboutUs from '@/components/AboutUs';
import HowItWorks from '@/components/HowItWorks';
import Testimonials from '@/components/Testimonials';
import Pricing from '@/components/Pricing';
import FAQ from '@/components/FAQ';
import CTA from '@/components/CTA';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';
import useScrollAnimation from '@/utils/useScrollAnimation';

const Index = () => {
  useScrollAnimation();

  useEffect(() => {
    document.title = "DeepFake Detector — Human vs AI Media Verification";
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#070A13] text-slate-100">
      <Navbar />
      <Hero />
      <AboutUs />
      <HumanVsAI />
      <HowItWorks />
      <Features />
      <Pricing />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default Index;
