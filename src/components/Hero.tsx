import React, { useState, useEffect } from 'react';
import { ShieldCheck, Award, Leaf, Sparkles, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeroProps {
  scrollToSection: (id: string) => void;
}

const BACKGROUND_IMAGES = [
  'https://ik.imagekit.io/72dmudtmj/ChatGPT%20Image%20Jul%203,%202026,%2004_58_32%20PM.png',
  'https://ik.imagekit.io/72dmudtmj/ChatGPT%20Image%20Jul%202,%202026,%2009_33_49%20AM.png'
];

export default function Hero({ scrollToSection }: HeroProps) {
  const [currentBgIndex, setCurrentBgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBgIndex((prev) => (prev + 1) % BACKGROUND_IMAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section 
      id="home"
      className="relative min-h-[60vh] md:min-h-[70vh] flex flex-col justify-center items-start text-left overflow-hidden pt-12 pb-12 px-4 sm:px-6 lg:px-8 bg-neutral-900"
    >
      <AnimatePresence>
        <motion.div
          key={currentBgIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `radial-gradient(circle at center, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.1) 100%), url(${BACKGROUND_IMAGES[currentBgIndex]}?tr=w-1400,q-80,f-auto)`,
          }}
        />
      </AnimatePresence>

      {/* Visual Enhancers / Decorative elements */}
      <div className="absolute top-1/4 left-1/10 w-2 h-2 rounded-full bg-accent opacity-40 animate-pulse" />
      <div className="absolute bottom-1/3 right-1/10 w-3 h-3 rounded-full bg-accent opacity-30 animate-bounce" />
      <div className="absolute top-1/3 right-1/4 w-1.5 h-1.5 rounded-full bg-accent opacity-50 animate-pulse" />

      {/* Main Hero Content */}
      <div className="w-full max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-start gap-12 z-10 pt-10">
        
        {/* Typography */}
        <div className="flex flex-col items-start text-left animate-fade-in w-full md:w-1/2">
          <span className="font-serif text-white text-2xl sm:text-3xl md:text-4xl tracking-wider mb-2 drop-shadow-sm">
            Welcome to
          </span>
          <h1 className="font-serif text-accent text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-4 drop-shadow-md">
            SS Sweets
          </h1>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-medium text-white mb-8 drop-shadow-sm">
            Traditional Sweet Shop<br />in Nagore
          </h2>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="h-[2px] w-16 bg-accent" />
            <svg className="w-5 h-5 text-accent fill-accent animate-spin" style={{ animationDuration: '8s' }} viewBox="0 0 24 24">
              <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" />
            </svg>
            <div className="h-[2px] w-16 bg-accent" />
          </div>
          
          <button
            onClick={() => scrollToSection('sweets-menu')}
            className="inline-flex items-center gap-2 px-8 py-3 bg-ink hover:bg-ink/90 text-white font-bold uppercase tracking-widest rounded-full transition-colors shadow-lg"
          >
            Explore Sweets
          </button>
        </div>
      </div>
    </section>
  );
}
