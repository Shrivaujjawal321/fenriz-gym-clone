
import React, { useState, useEffect } from 'react';
import { Language, TeamMember } from './types';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import CourseCard from './components/CourseCard';
import AIChat from './components/AIChat';
import LiveCoach from './components/LiveCoach';
import { COURSES, TEAM, PRICING_PLANS, FENRIZ_LOGO, FLEXIBLE_OFFERS, EVENTS_DATA, PARTNER_LOGOS, SECTION_DIVIDERS } from './constants';
import { Instagram, Facebook, Mail, MapPin, Phone, ChevronRight, Star, X, ShoppingBag, HelpCircle, Calendar, Users } from 'lucide-react';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>(Language.DE);
  const [activePricingTab, setActivePricingTab] = useState(12);
  const [selectedCoach, setSelectedCoach] = useState<TeamMember | null>(null);

  // Scroll Reveal Implementation
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-active');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-accent selection:text-black">
      <Navigation lang={lang} setLang={setLang} activeSection="home" />
      
      <main>
        <Hero lang={lang} />

        {/* Courses Section */}
        <section id="courses" className="py-24 px-6 max-w-7xl mx-auto reveal">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 space-y-4 md:space-y-0">
            <div className="max-w-2xl">
              <p className="text-accent font-bold tracking-[0.3em] text-[10px] mb-4 uppercase">
                {lang === Language.DE ? 'UNSERE KURSE' : 'OUR COURSES'}
              </p>
              <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter leading-[0.9]">
                {lang === Language.DE ? 'TRAINIER MIT' : 'TRAIN WITH'}<br/>{lang === Language.DE ? 'DEN BESTEN' : 'THE BEST'}
              </h2>
            </div>
            <p className="max-w-md text-secondary text-sm md:text-base leading-relaxed">
              {lang === Language.DE 
                ? 'Auf über 1500 m² bieten wir dir ein breites Spektrum an Kampfsport, Fitness und Erholung im Herzen von Berlin Kreuzberg.'
                : 'Over 1500 m² of martial arts, fitness, and recovery in the heart of Berlin Kreuzberg.'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COURSES.map(course => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>

        {/* Divider 1 */}
        <div className="h-[60vh] w-full relative reveal overflow-hidden">
          <img src={SECTION_DIVIDERS.home1} alt="Gym" className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
             <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-center px-6">
                {lang === Language.DE ? 'ERFAHRUNG TRIFFT COMMUNITY' : 'EXPERIENCE MEETS COMMUNITY'}
             </h2>
          </div>
        </div>

        {/* Trial Training Section */}
        <section className="py-24 bg-[#0f0f0f] overflow-hidden reveal">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-8 uppercase leading-[0.9]">
                {lang === Language.DE ? 'PROBETRAINING' : 'TRIAL TRAINING'}
              </h2>
              <p className="text-secondary text-lg mb-10 leading-relaxed max-w-lg">
                {lang === Language.DE 
                  ? 'Du möchtest ein kostenloses Probetraining machen? Komm einfach während unserer Öffnungszeiten vorbei. Wir beraten dich, finden einen Termin und zeigen dir das Gym.'
                  : 'Want a free trial training? Just drop by during opening hours. We will find a fitting slot and show you around.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="accent-gradient px-10 py-5 font-bold text-xs tracking-widest text-black hover:scale-105 transition-transform uppercase">
                  {lang === Language.DE ? 'JETZT ANMELDEN' : 'BOOK TRIAL'}
                </button>
                <a href="https://help.fenriz-gym.com/" target="_blank" className="border border-white px-10 py-5 font-bold text-xs tracking-widest hover:bg-white hover:text-black transition-all text-center uppercase">
                  HELP CENTER
                </a>
              </div>
            </div>
            <div className="relative group">
              <div className="absolute inset-0 border-2 border-accent translate-x-4 translate-y-4 -z-10"></div>
              <img src="https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/659f7515956607296cd70e38_home_probetraining_img.webp" alt="Trial Training" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
            </div>
          </div>
        </section>

        {/* Divider 2 */}
        <div className="h-[60vh] w-full relative reveal overflow-hidden">
          <img src={SECTION_DIVIDERS.home2} alt="Gym" className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
             <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-center px-6">
                {lang === Language.DE ? 'KREUZBERG ORIGINAL' : 'KREUZBERG ORIGINAL'}
             </h2>
          </div>
        </div>

        {/* About Section */}
        <section id="about" className="py-24 px-6 reveal max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1">
              <img src="https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/65840f7c53d4292068f05f7a_about_about_img.png" alt="About Fenriz" className="w-full h-auto border border-subtle grayscale hover:grayscale-0 transition-all duration-700" />
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-accent font-bold tracking-[0.3em] text-[10px] mb-4 uppercase">{lang === Language.DE ? 'ÜBER UNS' : 'ABOUT US'}</p>
              <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-8 uppercase leading-[0.9]">ESTABLISHED <span className="text-accent">2010</span></h2>
              <p className="text-secondary text-base leading-relaxed mb-10">
                {lang === Language.DE 
                  ? 'Wir sind seit 2010 am Moritzplatz zuhause. Was als reines MMA-Gym begann, hat sich zu einem Stützpunkt für MMA, BJJ und Muay Thai entwickelt. An sieben Tagen die Woche sorgen unser Team und die Community in über 140 Kursen für Action.'
                  : 'Based at Moritzplatz since 2010. Originally an MMA gym, we evolved into a hub for MMA, BJJ, and Muay Thai with over 140 classes a week.'}
              </p>
              <div className="flex flex-wrap items-center gap-12 opacity-60 hover:opacity-100 transition-opacity grayscale hover:grayscale-0">
                {PARTNER_LOGOS.map(logo => (
                  <a key={logo.name} href={logo.url} target="_blank" className="transition-transform hover:scale-110">
                    <img src={logo.image} alt={logo.name} className="h-12 w-auto object-contain" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Divider 3 */}
        <div className="h-[60vh] w-full relative reveal overflow-hidden">
          <img src={SECTION_DIVIDERS.home3} alt="Gym" className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
             <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-center px-6">
                {lang === Language.DE ? 'HÄRTER ALS DER REST' : 'TOUGHER THAN THE REST'}
             </h2>
          </div>
        </div>

        {/* Pricing Section */}
        <section id="pricing" className="py-24 px-6 reveal">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-12 uppercase leading-[0.9]">{lang === Language.DE ? 'PREISE' : 'PRICING'}</h2>
              
              <div className="inline-flex bg-zinc-900/50 p-1.5 rounded-sm border border-subtle mb-16">
                {[3, 6, 12, 24].map(m => (
                  <button 
                    key={m} 
                    onClick={() => setActivePricingTab(m)}
                    className={`px-8 py-3 text-[10px] font-bold tracking-[0.2em] transition-all ${activePricingTab === m ? 'bg-accent text-black shadow-lg' : 'text-secondary hover:text-white'}`}
                  >
                    {m} MONTHS
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-24">
              {PRICING_PLANS.map(tier => (
                <div key={tier.id} className={`relative p-10 border ${tier.bestSeller ? 'border-accent bg-accent/5' : 'border-subtle bg-black/40'} flex flex-col group hover:border-white transition-colors duration-500`}>
                  {tier.bestSeller && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-black text-[9px] font-extrabold px-4 py-1.5 rounded-full uppercase tracking-[0.2em]">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-2xl font-black mb-4 tracking-tighter">{tier.name}</h3>
                  <div className="flex items-baseline mb-8">
                    <span className="text-5xl font-black tracking-tighter">{tier.prices[activePricingTab]}€</span>
                    <span className="text-secondary text-[10px] font-bold ml-2 uppercase tracking-widest">/ month</span>
                  </div>
                  <ul className="space-y-5 mb-12 flex-1">
                    {tier.features.map((f, i) => (
                      <li key={i} className="text-xs text-secondary flex items-start space-x-3">
                        <ChevronRight size={14} className="text-accent mt-0.5 shrink-0" />
                        <span className="group-hover:text-white transition-colors">{f}</span>
                      </li>
                    ))}
                  </ul>
                  <button className={`w-full py-5 text-[10px] font-black tracking-[0.2em] transition-all uppercase ${tier.bestSeller ? 'accent-gradient text-black' : 'border border-white hover:bg-white hover:text-black'}`}>
                    CHOOSE PLAN
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {FLEXIBLE_OFFERS.map(offer => (
                <div key={offer.name} className="p-8 border border-subtle bg-black/20 hover:border-white transition-all">
                  <h4 className="text-sm font-bold tracking-widest uppercase mb-2">{offer.name}</h4>
                  <p className="text-2xl font-black text-accent mb-2">{offer.price}</p>
                  <p className="text-[10px] text-secondary font-bold uppercase tracking-widest">{offer.duration}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Events Section */}
        <section id="events" className="py-24 bg-[#0a0a0a] reveal overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 mb-16">
            <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter uppercase leading-[0.9]">UPCOMING <span className="text-accent">EVENTS</span></h2>
          </div>
          <div className="flex overflow-x-auto space-x-6 px-6 pb-12 scrollbar-hide">
            {EVENTS_DATA.map(event => (
              <div key={event.id} className="min-w-[350px] md:min-w-[450px] group cursor-pointer border border-subtle bg-black p-4">
                <div className="aspect-video overflow-hidden mb-6">
                  <img src={event.image} alt={event.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105" />
                </div>
                <p className="text-accent text-[10px] font-black tracking-widest mb-2 uppercase">{event.date} | {event.time}</p>
                <h3 className="text-2xl font-black tracking-tighter mb-4 uppercase">{event.title}</h3>
                <p className="text-secondary text-sm mb-6">{event.desc}</p>
                <button className="flex items-center space-x-2 text-[10px] font-black tracking-widest uppercase text-white hover:text-accent transition-colors">
                  <span>LEARN MORE</span> <ChevronRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Team Section */}
        <section id="team" className="py-24 px-6 max-w-7xl mx-auto reveal">
          <div className="flex justify-between items-end mb-16">
            <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter uppercase leading-[0.9]">The Crew</h2>
            <div className="hidden md:block w-32 h-2 bg-accent"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {TEAM.map(member => (
              <div key={member.id} className="group cursor-pointer" onClick={() => setSelectedCoach(member)}>
                <div className="aspect-[4/5] overflow-hidden bg-zinc-900 mb-6 relative">
                  <img src={member.image} alt={member.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="bg-white text-black px-6 py-3 text-[10px] font-bold tracking-widest uppercase">VIEW BIO</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-3xl font-extrabold tracking-tighter uppercase">{member.name}</h4>
                    <p className="text-accent text-[10px] font-bold tracking-[0.2em] uppercase">{member.role}</p>
                  </div>
                  {member.rank && (
                    <div className="bg-zinc-800 px-3 py-1.5 rounded-sm border border-subtle">
                      <span className="text-[9px] font-bold uppercase tracking-widest">{member.rank}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Shop & FAQ Section */}
        <section className="py-24 px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 reveal">
          <div className="p-12 border border-subtle bg-zinc-900/30 group">
            <ShoppingBag className="text-accent mb-8" size={48} />
            <h3 className="text-4xl font-black tracking-tighter mb-6 uppercase leading-none">FENRIZ <br/><span className="text-accent">SHOP</span></h3>
            <p className="text-secondary text-sm leading-relaxed mb-10">
              {lang === Language.DE 
                ? 'Fenriz, Kardia oder Gracie Merch gefällig? In unserem Onlineshop bekommst du T-Shirts, Hoodies, Caps und mehr.'
                : 'Need Fenriz, Kardia or Gracie Merch? Get T-shirts, hoodies, caps and more in our online shop.'}
            </p>
            <a href="https://shop.fenriz-gym.com" target="_blank" className="inline-block accent-gradient px-10 py-5 text-[10px] font-black tracking-widest text-black hover:scale-105 transition-transform uppercase">
              GO TO SHOP
            </a>
          </div>
          <div className="p-12 border border-subtle bg-zinc-900/30">
            <HelpCircle className="text-accent mb-8" size={48} />
            <h3 className="text-4xl font-black tracking-tighter mb-6 uppercase leading-none">FAQ & <br/><span className="text-accent">CONTACT</span></h3>
            <p className="text-secondary text-sm leading-relaxed mb-10">
              {lang === Language.DE 
                ? 'Besuche unser Helpcenter oder schreib uns eine E-Mail. Wir helfen dir gerne bei Fragen zu Mitgliedschaften oder Probetraining.'
                : 'Visit our helpcenter or write us an email. We are happy to help with any questions regarding memberships or trials.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="https://help.fenriz-gym.com/" target="_blank" className="border border-white px-8 py-4 text-[10px] font-black tracking-widest hover:bg-white hover:text-black transition-all text-center uppercase">
                HELP CENTER
              </a>
              <a href="mailto:help@fenriz-gym.com" className="border border-white px-8 py-4 text-[10px] font-black tracking-widest hover:bg-white hover:text-black transition-all text-center uppercase">
                EMAIL US
              </a>
            </div>
          </div>
        </section>

        {/* Team Modal */}
        {selectedCoach && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md transition-all duration-300">
            <div className="bg-[#0a0a0a] border border-subtle max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 relative shadow-2xl animate-modal-in">
              <button 
                onClick={() => setSelectedCoach(null)}
                className="absolute top-4 right-4 text-white hover:text-accent z-10 p-2"
              >
                <X size={32} />
              </button>
              <div className="aspect-[4/5] bg-zinc-900">
                <img src={selectedCoach.image} className="w-full h-full object-cover" />
              </div>
              <div className="p-12 flex flex-col justify-center">
                <p className="text-accent font-bold tracking-[0.3em] text-[10px] mb-4 uppercase">{selectedCoach.role}</p>
                <h3 className="text-5xl font-black tracking-tighter mb-4 uppercase">{selectedCoach.name}</h3>
                <div className="flex items-center space-x-4 mb-8">
                   {selectedCoach.rank && (
                      <div className="flex items-center space-x-2">
                        <Star size={14} className="text-accent fill-accent" />
                        <span className="text-xs font-bold uppercase tracking-widest">{selectedCoach.rank}</span>
                      </div>
                    )}
                    {selectedCoach.rankImage && (
                        <img src={selectedCoach.rankImage} alt="Belt" className="h-4 w-auto opacity-80" />
                    )}
                </div>
                <div className="h-px bg-subtle w-16 mb-8"></div>
                <p className="text-secondary text-lg leading-relaxed mb-10">
                  {selectedCoach.bio}
                </p>
                <button className="accent-gradient w-fit px-10 py-5 font-bold text-xs tracking-widest text-black uppercase">
                  CONTACT COACH
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="bg-black border-t border-subtle pt-24 pb-12 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-24">
            <div>
              <div className="mb-8">{FENRIZ_LOGO}</div>
              <p className="text-secondary text-sm leading-relaxed mb-8 max-w-xs">
                {lang === Language.DE ? 'Kampfsport. Aus Kreuzberg. Mit Liebe.' : 'Martial arts. From Kreuzberg. With Love.'}
              </p>
              <div className="flex space-x-4">
                {[Instagram, Facebook, Mail].map((Icon, i) => (
                  <a key={i} href="#" className="w-12 h-12 border border-subtle flex items-center justify-center hover:bg-white hover:text-black transition-all">
                    <Icon size={20} />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h5 className="font-black text-[10px] tracking-[0.3em] uppercase mb-10 text-white">{lang === Language.DE ? 'NAVIGATION' : 'LINKS'}</h5>
              <ul className="space-y-5 text-sm font-medium text-secondary">
                {['Courses', 'Pricing', 'Team', 'Schedule', 'Events', 'Shop'].map(item => (
                  <li key={item}><a href="#" className="hover:text-accent transition-colors uppercase">{item}</a></li>
                ))}
              </ul>
            </div>

            <div>
              <h5 className="font-black text-[10px] tracking-[0.3em] uppercase mb-10 text-white">{lang === Language.DE ? 'ÖFFNUNGSZEITEN' : 'HOURS'}</h5>
              <ul className="space-y-5 text-sm font-medium text-secondary">
                <li className="flex justify-between"><span>Mon-Fri</span> <span className="text-white">07:00 - 22:00</span></li>
                <li className="flex justify-between"><span>Saturday</span> <span className="text-white">10:00 - 16:00</span></li>
                <li className="flex justify-between"><span>Sunday</span> <span className="text-white">10:00 - 17:00</span></li>
              </ul>
            </div>

            <div>
              <h5 className="font-black text-[10px] tracking-[0.3em] uppercase mb-10 text-white">{lang === Language.DE ? 'ADRESSE' : 'LOCATION'}</h5>
              <div className="space-y-8">
                <div className="flex items-start space-x-4 text-sm font-medium text-secondary">
                  <MapPin size={20} className="text-accent shrink-0 mt-1" />
                  <span className="leading-relaxed">Lobeckstraße 36,<br />10969 Berlin, DE</span>
                </div>
                <a href="https://maps.google.com" target="_blank" className="w-full inline-block text-center py-5 border border-accent text-accent font-black text-[10px] tracking-[0.2em] hover:bg-accent hover:text-black transition-all uppercase">
                  Google Maps
                </a>
              </div>
            </div>
          </div>
          
          <div className="max-w-7xl mx-auto pt-8 border-t border-subtle flex flex-col md:flex-row justify-between items-center text-[9px] font-black tracking-[0.2em] text-zinc-700 uppercase">
            <p>© 2025 FENRIZ TRAININGSZENTRUM GMBH.</p>
            <div className="flex space-x-8 mt-6 md:mt-0">
              <a href="#" className="hover:text-white transition-colors uppercase">{lang === Language.DE ? 'Datenschutz' : 'Privacy'}</a>
              <a href="#" className="hover:text-white transition-colors uppercase">Imprint</a>
              <a href="#" className="hover:text-white transition-colors uppercase">Rules</a>
            </div>
          </div>
        </footer>
      </main>

      <AIChat />
      <LiveCoach />

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-modal-in {
          animation: modal-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .reveal {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .reveal-active {
          opacity: 1;
          transform: translateY(0);
        }
        .vertical-text {
          writing-mode: vertical-rl;
          text-orientation: mixed;
        }
      `}</style>
    </div>
  );
};

export default App;
