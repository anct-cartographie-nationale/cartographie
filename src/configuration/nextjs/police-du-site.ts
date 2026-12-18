import localFont from 'next/font/local';

export const marianne = localFont({
  src: [
    { path: './polices/marianne-light.woff2', weight: '300', style: 'normal' },
    { path: './polices/marianne-regular.woff2', weight: '400', style: 'normal' },
    { path: './polices/marianne-regular-italic.woff2', weight: '400', style: 'italic' },
    { path: './polices/marianne-medium.woff2', weight: '500', style: 'normal' },
    { path: './polices/marianne-bold.woff2', weight: '700', style: 'normal' }
  ],
  display: 'swap',
  preload: false,
  fallback: ['arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
  variable: '--font-marianne'
});
