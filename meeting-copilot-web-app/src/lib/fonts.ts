/**
 * Font Management Utility for Cluely WebApp
 * Centralized font loading and configuration
 */

import { Inter, JetBrains_Mono } from 'next/font/google';
import localFont from 'next/font/local';

// Google Fonts
export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

// PP Neue Montreal - Custom Font
export const ppNeueMontreal = localFont({
  src: [
    {
      path: '../../public/fonts/ppneuemontreal-thin.otf',
      weight: '100',
      style: 'normal',
    },
    {
      path: '../../public/fonts/ppneuemontreal-book.otf',
      weight: '400',
      style: 'normal',
    },
    {
      path: '../../public/fonts/ppneuemontreal-italic.otf',
      weight: '400',
      style: 'italic',
    },
    {
      path: '../../public/fonts/ppneuemontreal-medium.otf',
      weight: '500',
      style: 'normal',
    },
    {
      path: '../../public/fonts/ppneuemontreal-semibolditalic.otf',
      weight: '600',
      style: 'italic',
    },
    {
      path: '../../public/fonts/ppneuemontreal-bold.otf',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-pp-neue-montreal',
  display: 'swap',
});

// Font variable classes for easy use in components
export const fontVariables = [
  inter.variable,
  jetbrainsMono.variable,
  ppNeueMontreal.variable,
].join(' ');

// Export font objects for direct use
export const fonts = {
  sans: inter,
  mono: jetbrainsMono,
  display: ppNeueMontreal, // PP Neue Montreal as display font
} as const; 