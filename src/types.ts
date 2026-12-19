export type CosmeticType =
  | 'cape'
  | 'wing'
  | 'pet'
  | 'glasses'
  | 'necklace'
  | 'hat'
  | 'fx'
  | 'vip'
  | 'shield'
  | 'beard'
  | 'gloves'
  | 'belt'
  | 'staff'
  | 'boots';

export type ShopCategory = 'all' | 'cape' | 'wing' | 'gear' | 'pet' | 'fx' | 'free';

export type PageRoute = 'home' | 'shop' | 'download' | 'support';

export interface CosmeticItem {
  id: string;
  type: CosmeticType;
  title: string;
  fa: string;
  price: number;
  orig?: number;
  free?: boolean;
  partner?: string;
  sort: number;
  accent?: string;
  description?: string;
}

export interface CartItem {
  id: string;
  qty: number;
}

export interface FeatureItem {
  icon: 'bolt' | 'wing' | 'sliders' | 'sync' | 'shield' | 'gift' | 'user' | 'flag';
  title: string;
  description: string;
}

export interface StepItem {
  step: string;
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ShowcaseAsset {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  src: string;
  blend?: boolean;
  tag: string;
}
