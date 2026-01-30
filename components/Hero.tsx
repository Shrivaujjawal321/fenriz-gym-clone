
import React from 'react';
import { Language } from '../types';

const Hero: React.FC<{ lang: Language }> = ({ lang }) => {
  return (
    <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-black">
      {/* Three Layer Visual System */}
      <div className="absolute inset-0 z-0">
        {/* Layer 1: Background Image */}
        <img 
          src="https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/65ba5ebf6624166ae66b62fa_HERO-IMAGE-BACKGROUND.webp" 
          alt="Gym Interior" 
          className="w-full h-full object-cover"
        />
        {/* Layer 2: Gradient Overlay */}
        <img 
          src="https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/65b2793ff1873c6ffd224dfd_HERO-IMAGE-GRADIENT.webp" 
          alt="Overlay" 
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
        {/* Layer 3: Top Layer */}
        <img 
          src="https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/65b2793f65869bc18436292a_HERO-IMAGE-TOP-LAYER%201.webp" 
          alt="Particles" 
          className="absolute inset-0 w-full h-full object-cover pointer-events-none mix-blend-screen opacity-60"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-6 w-full max-w-6xl">
        <p className="text-accent font-black tracking-[0.5em] text-[10px] md:text-xs mb-8 uppercase animate-fade-in">
          {lang === Language.DE ? 'SEIT 2010 IN KREUZBERG' : 'EST. 2010 IN KREUZBERG'}
        </p>
        <h1 className="text-[12vw] md:text-[8vw] lg:text-[7vw] font-black tracking-tighter mb-8 leading-[0.85] uppercase animate-title-in">
          {lang === Language.DE ? 'MARTIAL ARTS.' : 'MARTIAL ARTS.'}<br />
          <span className="text-accent outline-text">
            {lang === Language.DE ? 'VON KREUZBERG.' : 'BERLIN STYLE.'}
          </span>
        </h1>
        <p className="text-base md:text-lg text-secondary max-w-xl mx-auto mb-12 opacity-80 leading-relaxed animate-fade-in-up">
          {lang === Language.DE 
            ? "Berlin's führender Martial Arts Hub. Training mit Liebe, Schweiß und Disziplin im Herzen von Kreuzberg."
            : "Berlin's leading martial arts hub. Training with love, sweat, and discipline in the heart of the city."}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 animate-fade-in-up">
          <button className="accent-gradient w-full sm:w-auto px-12 py-6 rounded-sm font-black text-[10px] tracking-[0.2em] text-black hover:scale-105 transition-all shadow-2xl uppercase">
            {lang === Language.DE ? 'JETZT STARTEN' : 'START NOW'}
          </button>
          <button className="border-2 border-white w-full sm:w-auto px-12 py-6 rounded-sm font-black text-[10px] tracking-[0.2em] hover:bg-white hover:text-black transition-all uppercase">
            {lang === Language.DE ? 'KURSE ANSEHEN' : 'VIEW COURSES'}
          </button>
        </div>
      </div>
      
      {/* Scroll indicator */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-4 opacity-40">
        <span className="text-[10px] font-bold tracking-widest uppercase vertical-text">Scroll</span>
        <div className="w-[1px] h-16 bg-white/50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1/2 bg-accent animate-scroll-dash"></div>
        </div>
      </div>

      <style>{`
        .outline-text {
          -webkit-text-stroke: 1px #ff6b00;
          color: transparent;
        }
        .vertical-text {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
        @keyframes scroll-dash {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(200%); }
        }
        .animate-scroll-dash {
          animation: scroll-dash 2s infinite linear;
        }
        @keyframes title-in {
          from { opacity: 0; transform: translateY(40px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-title-in {
          animation: title-in 1s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out forwards;
        }
        .animate-fade-in-up {
          animation: title-in 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards;
          opacity: 0;
        }
      `}</style>
    </section>
  );
};

export default Hero;
