
export enum Language {
  DE = 'DE',
  EN = 'EN'
}

export interface Course {
  id: string;
  title: string;
  description: string;
  imageColor: string;
  imageBw: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  rank?: string;
  rankImage?: string;
  bio: string;
  image: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  features: string[];
  bestSeller?: boolean;
  prices: {
    [months: number]: number;
  };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  image?: string;
  video?: string;
  groundingLinks?: { title: string; uri: string }[];
}
