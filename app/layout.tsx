import './globals.css';
import type { Metadata, Viewport } from 'next';
import ClientProviders from './ClientProviders';

export const metadata: Metadata = {
  title: 'Hope Admin — Hearing Hope',
  description:
    'Centralized admin control panel for the Hearing Hope ecosystem — CRM, PWAs, and mobile apps in a single, unified dashboard.',
  applicationName: 'Hope Admin',
  appleWebApp: {
    capable: true,
    /* default keeps status bar readable; header uses safe-area padding for notch / Dynamic Island */
    statusBarStyle: 'default',
    title: 'Hope Admin',
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  /* Matches the page canvas so the browser chrome blends with the app in both appearances. */
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F2F2F7' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
  colorScheme: 'light dark',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
