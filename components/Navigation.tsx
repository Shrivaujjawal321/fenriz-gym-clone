
import React, { useState, useEffect } from 'react';
import { FENRIZ_LOGO } from '../constants';
import { Language } from '../types';
import { Menu, X, Globe } from 'lucide-react';

interface NavigationProps {
  lang: Language;
  setLang: (l: Language) => void;
  activeSection: string;
}

const Navigation: React.FC<NavigationProps> = ({ lang, setLang, activeSection }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const links = [
    { name: lang === Language.DE ? 'KURSE' : 'COURSES', href: '#courses' },
    { name: lang === Language.DE ? 'PREISE' : 'PRICING', href: '#pricing' },
    { name: lang === Language.DE ? 'TEAM' : 'TEAM', href: '#team' },
    { name: lang === Language.DE ? 'KURSPLAN' : 'SCHEDULE', href: '#' },
    { name: lang === Language.DE ? 'KONTAKT' : 'CONTACT', href: '#' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-700 ${isScrolled ? 'bg-[#0a0a0a]/95 backdrop-blur-md py-4 border-b border-subtle' : 'bg-transparent py-8'}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <div className="cursor-pointer transition-transform hover:scale-105 active:scale-95" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
          {FENRIZ_LOGO}
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-12">
          {links.map((link) => (
            <a key={link.name} href={link.href} className="text-[10px] font-black tracking-[0.2em] hover:text-accent transition-colors">
              {link.name}
            </a>
          ))}
          <button 
            onClick={() => setLang(lang === Language.DE ? Language.EN : Language.DE)}
            className="flex items-center space-x-3 border border-subtle px-4 py-2 hover:border-white transition-all group"
          >
            <Globe size={12} className="group-hover:rotate-12 transition-transform" />
            <span className="text-[10px] font-black tracking-[0.2em]">{lang}</span>
          </button>
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden p-2 text-white hover:text-accent transition-colors" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X size={32} /> : <Menu size={32} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div className={`fixed inset-0 bg-[#0a0a0a] z-[120] flex flex-col items-center justify-center space-y-12 transition-all duration-700 md:hidden ${isMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}>
        <button onClick={() => setIsMenuOpen(false)} className="absolute top-8 right-6 p-2"><X size={36} /></button>
        <div className="mb-12">{FENRIZ_LOGO}</div>
        <div className="flex flex-col items-center space-y-8">
          {links.map((link) => (
            <a 
              key={link.name} 
              href={link.href} 
              onClick={() => setIsMenuOpen(false)} 
              className="text-4xl font-black tracking-tighter hover:text-accent transition-colors uppercase"
            >
              {link.name}
            </a>
          ))}
        </div>
        <button 
          onClick={() => { setLang(lang === Language.DE ? Language.EN : Language.DE); setIsMenuOpen(false); }}
          className="text-xs font-black tracking-[0.3em] border border-accent text-accent px-10 py-5 hover:bg-accent hover:text-black transition-all"
        >
          {lang === Language.DE ? 'SWITCH TO ENGLISH' : 'AUF DEUTSCH WECHSELN'}
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
