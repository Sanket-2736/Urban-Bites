import '@fortawesome/fontawesome-svg-core/styles.css';
import { config } from '@fortawesome/fontawesome-svg-core';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ScrollProgress from '@/components/ScrollProgress';
import { fontClassNames } from '@/config/fonts';
import { MotionConfig } from 'framer-motion';

config.autoAddCss = false;

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#120E0C',
};

export const metadata = {
  title: 'Urban Bites Café | Tasty Bites @ Urban Bites',
  description:
    'Tasty Bites @ Urban Bites — Where artisan coffee meets fresh, handcrafted bites and warm bakery creations.',
  icons: {
    icon: [
      { url: '/logo.png', type: 'image/png' },
    ],
    shortcut: ['/logo.png'],
    apple: [{ url: '/logo.png', type: 'image/png' }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={fontClassNames}>
      <body className="bg-[#120E0C] text-[#F5EFE6] antialiased selection:bg-[#D99B52] selection:text-[#120E0C]">
        <MotionConfig reducedMotion="user">
          <div className="relative min-h-screen flex flex-col">
            <div className="fixed-background" aria-hidden="true" />
            <ScrollProgress />
            <Navbar />
            <div className="flex-1">{children}</div>
            <Footer />
          </div>
        </MotionConfig>
      </body>
    </html>
  );
}
