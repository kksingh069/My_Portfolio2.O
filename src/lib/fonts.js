import {
  Bebas_Neue,
  Albert_Sans,
  Playfair_Display,
  Space_Mono,
  Inter_Tight,
} from 'next/font/google';

export const bebasNeue = Bebas_Neue({ weight: ['400'], subsets: ['latin'], variable: '--font-bebas-neue' });
export const albertSans = Albert_Sans({ subsets: ['latin'], variable: '--font-albert-sans' });
export const playfairDisplay = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair-display' });
export const spaceMono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--font-space-mono' });

/* Inter Tight is the font of every heading */
export const interTight = Inter_Tight({ weight: ['500', '600', '700', '800'], subsets: ['latin'], variable: '--font-inter-tight', display: 'swap' });
