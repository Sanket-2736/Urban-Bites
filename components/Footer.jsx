'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLocationDot,
  faPhone,
  faEnvelope,
  faClock,
  faArrowUpRightFromSquare,
} from '@fortawesome/free-solid-svg-icons';
import {
  faInstagram,
  faFacebookF,
  faXTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import { CAFE_INFO, CAFE_IMAGES } from '@/config/cafeConfig';

const SOCIAL_LINKS = [
  { label: 'Instagram', href: CAFE_INFO.social.instagram, icon: faInstagram },
  { label: 'Facebook', href: CAFE_INFO.social.facebook, icon: faFacebookF },
  { label: 'X (Twitter)', href: CAFE_INFO.social.twitter, icon: faXTwitter },
  { label: 'YouTube', href: CAFE_INFO.social.youtube, icon: faYoutube },
];

export default function Footer() {
  return (
    <footer className="relative bg-[#0E0B09] border-t border-[#3A2E26] text-[#C8B9A6] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[680px] h-[220px] rounded-full bg-[#D99B52]/6 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Left: Brand Identity */}
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3.5 group">
              <div className="h-14 w-14 rounded-xl overflow-hidden border border-[#3A2E26] bg-[#1C1613] flex items-center justify-center shrink-0 group-hover:border-[#D99B52] transition-colors">
                <img
                  src={CAFE_IMAGES.logo}
                  alt="Urban Bites Café Logo"
                  className="h-12 w-auto object-contain"
                />
              </div>
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#F5EFE6] leading-tight">
                  {CAFE_INFO.name}
                </h3>
                <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#D99B52] mt-0.5">
                  {CAFE_INFO.tagline}
                </p>
              </div>
            </Link>
            <p className="text-sm text-[#9D8B7E] leading-relaxed max-w-sm">
              {CAFE_INFO.description}
            </p>
          </div>

          {/* Center: Quick Links */}
          <div className="md:col-span-2 space-y-4">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#D99B52]">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: '/', label: 'Home' },
                { href: '/menu', label: 'Menu' },
                { href: '/about', label: 'About' },
                { href: '/contact', label: 'Contact' },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#C8B9A6] hover:text-[#D99B52] transition-colors inline-flex items-center gap-1.5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Center-Right: Visit & Hours */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#D99B52]">
              Visit & Hours
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5 text-[#C8B9A6]">
                <FontAwesomeIcon
                  icon={faLocationDot}
                  className="w-3.5 h-3.5 text-[#D99B52] mt-1 shrink-0"
                />
                <span>{CAFE_INFO.address}</span>
              </li>
              <li className="flex items-start gap-2.5 text-[#C8B9A6]">
                <FontAwesomeIcon
                  icon={faClock}
                  className="w-3.5 h-3.5 text-[#D99B52] mt-1 shrink-0"
                />
                <div className="font-mono text-xs leading-relaxed tabular-nums">
                  <div>Mon-Fri: {CAFE_INFO.hours.weekday}</div>
                  <div>Sat-Sun: {CAFE_INFO.hours.weekend}</div>
                </div>
              </li>
              <li className="flex items-center gap-2.5 text-[#C8B9A6]">
                <FontAwesomeIcon
                  icon={faPhone}
                  className="w-3.5 h-3.5 text-[#D99B52] shrink-0"
                />
                <a
                  href={`tel:${CAFE_INFO.phone}`}
                  className="font-mono text-xs hover:text-[#D99B52] transition-colors tabular-nums"
                >
                  {CAFE_INFO.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-[#C8B9A6]">
                <FontAwesomeIcon
                  icon={faEnvelope}
                  className="w-3.5 h-3.5 text-[#D99B52] shrink-0"
                />
                <a
                  href={`mailto:${CAFE_INFO.email}`}
                  className="text-xs hover:text-[#D99B52] transition-colors"
                >
                  {CAFE_INFO.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Right: Social */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#D99B52]">
              Follow Us
            </h4>
            <p className="text-sm text-[#9D8B7E] leading-relaxed">
              Daily roasts, fresh pastry drops, and late-evening pours straight from our bar.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full bg-[#1C1613] border border-[#3A2E26] flex items-center justify-center text-[#C8B9A6] hover:bg-[#D99B52] hover:border-[#D99B52] hover:text-[#120E0C] hover:scale-105 hover:shadow-[0_0_18px_rgba(217,155,82,0.35)] transition-all duration-200"
                >
                  <FontAwesomeIcon icon={social.icon} className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-6 border-t border-[#3A2E26]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9D8B7E]">
          <p>&copy; 2026 Urban Bites. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5 font-mono">
            <span>Icons by</span>
            <a
              href="https://fontawesome.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#D99B52] hover:text-[#E8B77A] inline-flex items-center gap-1 transition-colors"
            >
              <span>Font Awesome</span>
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="w-2.5 h-2.5" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
