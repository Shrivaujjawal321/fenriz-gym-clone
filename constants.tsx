
import React from 'react';
import { Course, TeamMember, PricingPlan } from './types';

export const COURSES: Course[] = [
  { 
    id: 'muay-thai', 
    title: 'MUAY THAI', 
    description: 'The Art of Eight Limbs. Striking, clinching, and power. Originating from Thailand, Muay Thai is a striking martial art renowned for its dynamic techniques and powerful kicks.', 
    imageColor: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/657863433be3893ed75d3afc_course-thumb-muay-thai.webp',
    imageBw: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65b0d0f9158698aa192e8ba5_course-thumb-mt-bw.webp'
  },
  { 
    id: 'mma', 
    title: 'MMA', 
    description: 'Mixed Martial Arts. Integrating striking and grappling. A fusion and balance of styles to create well-rounded athletes.', 
    imageColor: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a671be769713f93a55f0ca_course-thumb-mma.webp',
    imageBw: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65b0d12db0a52d74129f5d36_course-thumb-mma-bw.webp'
  },
  { 
    id: 'bjj', 
    title: 'BJJ', 
    description: 'Brazilian Jiu-Jitsu. The gentle art of submission. Focus on technical ground games and leverage.', 
    imageColor: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/657863668fb8c6272436ab80_course-thumb-bjj.webp',
    imageBw: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65b0d14290d9454ed59c224b_course-thumb-bjj-bw.webp'
  },
  { 
    id: 'boxing', 
    title: 'BOXING', 
    description: 'The Sweet Science. Footwork, head movement, and jabs. Cultivates discipline, strategy, and mental agility.', 
    imageColor: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65786370518890b6172022a4_course-thumb-boxen.webp',
    imageBw: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65b0d1505bee8daebae0167c_course-thumb-boxen-bw.webp'
  },
  { 
    id: 'fitness', 
    title: 'FITNESS', 
    description: 'Functional training for martial arts performance. Over 200m² of space for functional strength and conditioning.', 
    imageColor: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65b0d03c9ad56c822b52da90_course-thumb-fitness.webp',
    imageBw: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65b0d0e0b586d37d7a9ab834_course-thumb-fitness-bw.webp'
  },
  { 
    id: 'recovery', 
    title: 'RECOVERY', 
    description: 'Mobility and restoration for peak longevity. Yoga classes and professional massages available.', 
    imageColor: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/6578630c8086346e7bfa60f3_course-thumb-recovery.webp',
    imageBw: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65b0d11cbf8f3379cdb4a165_course-thumb-recovery-bw.webp'
  },
];

export const TEAM: TeamMember[] = [
  { 
    id: 'ulf', 
    name: 'ULF', 
    role: 'Head Coach MMA', 
    bio: 'Ulf has been teaching martial arts since 1995. He was 3x German and 8x Berlin champion in freefighting and took 3rd place at the worlds in 2003. He has fought 8 professional MMA fights.', 
    image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a555e04c99e4145af26d49_Fenriz_Trainer_Ulf.webp'
  },
  { 
    id: 'stas', 
    name: 'STANISLAV (STAS)', 
    role: 'Muay Thai/K1 Coach', 
    rank: 'World Champion', 
    bio: 'The Ukrainian-born professional fighter holds several Muay Thai and kickboxing titles, including world, two-time European and five-time Ukrainian champion. Experience from over 250 amateur fights.', 
    image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a556ac44a01ca1478e0405_Fenriz_Trainer_Stas.webp'
  },
  { 
    id: 'luciano', 
    name: 'LUCIANO', 
    role: 'Boxing Coach', 
    bio: 'Luciano started his boxing career at the age of six, inspired and trained by his father, himself a former professional boxer. Luciano later fought successfully in the 1st Bundesliga.', 
    image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a55722575504bd288831cd_Fenriz_Trainer_Luciano.webp'
  },
  { 
    id: 'sylvia', 
    name: 'SYLVIA', 
    role: 'MMA/Wrestling/BJJ', 
    rank: 'Brown Belt', 
    rankImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a5469472699f73e6a5bd22_BELT-BROWN-00%20Stripes.webp',
    bio: 'Sylvia is an experienced competitor with numerous appearances in the cage and on the mat. The professional MMA fighter shares her extensive knowledge by teaching wrestling, BJJ and grappling.', 
    image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a555edb386b9a66bdfba46_Fenriz_Trainer_Sylvia.webp'
  },
  { 
    id: 'felipe', 
    name: 'FELIPE', 
    role: 'BJJ Coach', 
    rank: 'Black Belt', 
    rankImage: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a5461a5f45f6ee5ce2d7c0_BELT-BLACK-02%20Stripes.webp',
    bio: 'A 2nd Degree Black Belt bringing high-level Brazilian Jiu-Jitsu instruction to Fenriz Gym. Focused on technical excellence and community growth.', 
    image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/66a26ca0df61e963788fac2d_Fenriz_Trainer_Portraits_5451_Felipe%20(1).webp'
  },
  { 
    id: 'jesse', 
    name: 'JESSE-BJÖRN', 
    role: 'Muay Thai Coach', 
    bio: 'Jesse is known as a technical and creative Muay Thai and MMA fighter, with a high fight IQ. He fought professionally at international shows like Cage Warriors Strike Force and Muay Thai Grand Prix.', 
    image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65a557342983e61774387bd7_Fenriz_Trainer_Bjo%CC%88rn.webp'
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  { 
    id: 's', 
    name: 'FENRIZ S', 
    features: ['4 Courses / month', 'Unlimited Independent Training*', 'Seminar Discounts'],
    prices: { 3: 89, 6: 79, 12: 69, 24: 59 }
  },
  { 
    id: 'm', 
    name: 'FENRIZ M', 
    features: ['8 Courses / month', 'Unlimited Independent Training*', 'Seminar Discounts'],
    bestSeller: true,
    prices: { 3: 109, 6: 99, 12: 89, 24: 79 }
  },
  { 
    id: 'l', 
    name: 'FENRIZ L', 
    features: ['12 Courses / month', 'Unlimited Independent Training*', 'Seminar Discounts'],
    prices: { 3: 129, 6: 119, 12: 109, 24: 99 }
  },
  { 
    id: 'flat', 
    name: 'FENRIZ FLAT', 
    features: ['Unlimited Courses', 'Unlimited Independent Training*', 'Seminar Discounts'],
    prices: { 3: 149, 6: 139, 12: 129, 24: 119 }
  },
];

export const FLEXIBLE_OFFERS = [
  { name: '10 x Card Yearly', price: '200€', duration: '12 months' },
  { name: '10 x Card Monthly', price: '125€', duration: '1 month' },
  { name: 'Early Bird 10 x Card', price: '175€', duration: '12 months (Mon-Fri 07-14)' },
  { name: 'Early Bird Member', price: '99€/mo', duration: 'Min 1 month (Mon-Fri 07-14)' },
];

export const EVENTS_DATA = [
  { id: '1', title: 'Muay Thai Series #19', date: 'Saturday, 7.2.26', time: '12:30 - 17:00', desc: 'Amateur Muay Thai Competition', image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/6967a4b9a64337f87797d003_eventbride-Banner-MTS19.jpg' },
  { id: '2', title: 'Boxsparring with Luciano', date: 'Saturdays, 7.3.26', time: '13:30 - 15:00', desc: 'Boxsparring for experienced boxers.', image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65dc6f0ee3c8690d12b30c77_boxsparring.jpg' },
  { id: '3', title: 'Gracie Academy Open Mat', date: 'Sundays', time: '15:00 - 16:30', desc: 'Open Mat für Grappling und BJJ', image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/65d75f4bd61a931a1c0db133_open-mat-banner.png' },
  { id: '4', title: 'Kardia - Sparring', date: 'Sundays', time: '13:15 - 14:30', desc: 'Fortgeschrittenes Muay Thai Sparring', image: 'https://cdn.prod.website-files.com/655f1bf932949f9dd0072eaf/68dba993b283e1eac4a38702_https___cdn.evbuc.com_images_767399399_573270992937_1_original.jpeg' },
];

export const PARTNER_LOGOS = [
  { name: 'WBC Germany', url: 'https://wbcgermany.de/', image: 'https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/696de739d1351a361b9d1597_Logo_wbc_website.png' },
  { name: 'GEMMAF', url: 'https://gemmaf.de/', image: 'https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/6578755e56e275fe188a612f_home_about_logo-01.webp' },
  { name: 'AMMAG', url: 'https://ammag.de/', image: 'https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/6578755e1a7598090cafd681_home_about_logo-02.webp' },
];

export const SECTION_DIVIDERS = {
  home1: 'https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/65b1583d48a939a20cb944c3_home_section-divider_img-01.webp',
  home2: 'https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/659e86652b31b7d74c1a5cc3_home_section-divider_img-02.webp',
  home3: 'https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/659e866503acf6ed2d4432f9_home_section-divider_img-03.webp',
};

export const FENRIZ_LOGO_URL = 'https://cdn.prod.website-files.com/655f1188cf5e283d9d642d99/65782e12af1d447a19a36eac_fenriz-logo.svg';

export const FENRIZ_LOGO = (
  <img src={FENRIZ_LOGO_URL} alt="FENRIZ" className="h-10 w-auto" />
);
