'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faClock,
  faLocationDot,
  faUtensils,
  faPhone,
  faMugHot,
  faLeaf,
  faSeedling,
  faFire,
  faQuoteLeft,
} from '@fortawesome/free-solid-svg-icons';
import { CAFE_IMAGES, CAFE_INFO } from '@/config/cafeConfig';

const SIGNATURES = [
  {
    title: 'Espresso & Latte Art',
    subtitle: 'Single-Origin Pulls',
    description:
      'Velvety microfoam poured over rich, chocolatey double shots roasted in small batches.',
    image: CAFE_IMAGES.latteart,
    alt: 'Overhead latte art on dark espresso table',
    note: 'Caramel · Dark Cocoa · Silky Finish',
    icon: faMugHot,
  },
  {
    title: 'Signature Black Cup',
    subtitle: 'Slow Brewed Craft',
    description:
      'Full-bodied pour-overs and chilled cold brews steeped gently for clean, aromatic depth.',
    image: CAFE_IMAGES.cupLatte,
    alt: 'Angled black ceramic latte cup on warm wood',
    note: 'Toasted Hazelnut · Citrus Lift',
    icon: faFire,
  },
  {
    title: 'Warm Booth & Bakes',
    subtitle: 'Handcrafted Daily',
    description:
      'Golden bread toasts, flaky croissants, and savoury bites served warm under amber lights.',
    image: CAFE_IMAGES.booth,
    alt: 'Warm pendant-lit cafe booth seating',
    note: 'Cultured Butter · Fresh Sourdough',
    icon: faUtensils,
  },
];

const EASE = [0.22, 1, 0.36, 1];

export default function HomePage() {
  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroProgress, [0, 1], ['0%', '18%']);
  const heroImgScale = useTransform(heroProgress, [0, 1], [1.02, 1.1]);
  const heroContentOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.15]);

  const quoteRef = useRef(null);
  const { scrollYProgress: quoteProgress } = useScroll({
    target: quoteRef,
    offset: ['start end', 'end start'],
  });
  const quoteImgY = useTransform(quoteProgress, [0, 1], ['-10%', '10%']);

  return (
    <main className="bg-[#120E0C] text-[#F5EFE6]">
      {/* 1. PARALLAX HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[92vh] w-full flex items-center justify-center overflow-hidden pt-[76px]"
      >
        <motion.div
          style={{ y: heroImgY, scale: heroImgScale }}
          className="absolute inset-0 will-change-transform"
        >
          <picture>
            <source media="(max-width: 768px)" srcSet={CAFE_IMAGES.doorway} />
            <img
              src={CAFE_IMAGES.landscape}
              alt="Urban Bites Café counter and warm seating"
              className="w-full h-full object-cover"
            />
          </picture>
        </motion.div>

        {/* Rich Multi-Stop Dark Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#120E0C] via-[#120E0C]/65 to-[#120E0C]/40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,155,82,0.12)_0%,transparent_65%)]"
        />

        <motion.div
          style={{ opacity: heroContentOpacity }}
          className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-16"
        >
          {/* Logo Mark Badge */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full glass-panel border border-[#D99B52]/40 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#D99B52]" />
            <span className="font-mono text-xs tracking-[0.2em] uppercase text-[#E8B77A]">
              {CAFE_INFO.tagline}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
            className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#F5EFE6] leading-[1.06] mb-6"
          >
            {CAFE_INFO.name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24, ease: EASE }}
            className="font-serif italic text-xl sm:text-2xl lg:text-3xl text-[#C8B9A6] max-w-2xl mx-auto leading-relaxed mb-10"
          >
            {CAFE_INFO.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.36, ease: EASE }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              href="/menu"
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#D99B52] text-[#120E0C] font-semibold text-sm sm:text-base tracking-wide hover:bg-[#E8B77A] hover:shadow-[0_0_28px_rgba(217,155,82,0.45)] transition-all duration-300"
            >
              <span>Explore Menu</span>
              <FontAwesomeIcon
                icon={faArrowRight}
                className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl glass-panel border border-[#F5EFE6]/25 text-[#F5EFE6] font-medium text-sm sm:text-base tracking-wide hover:border-[#D99B52] hover:text-[#E8B77A] transition-all duration-300"
            >
              <span>Our Story</span>
            </Link>
          </motion.div>

          {/* Subtle Metadata Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.55 }}
            className="mt-14 pt-6 border-t border-[#3A2E26]/70 inline-flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-mono text-[#C8B9A6]"
          >
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faClock} className="w-3.5 h-3.5 text-[#D99B52]" />
              <span>Daily {CAFE_INFO.hours.weekday}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faUtensils} className="w-3.5 h-3.5 text-[#D99B52]" />
              <span>Dine-In &amp; Takeaway</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faMugHot} className="w-3.5 h-3.5 text-[#D99B52]" />
              <span>Small-Batch Espresso</span>
            </span>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. FEATURED SIGNATURE CREATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.7, ease: EASE }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <span className="eyebrow mb-3">
              <FontAwesomeIcon icon={faMugHot} className="w-3 h-3" />
              Signature Selection
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5EFE6]">
              Featured Signature Creations
            </h2>
          </div>
          <Link
            href="/menu"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#D99B52] hover:text-[#E8B77A] transition-colors shrink-0"
          >
            <span>View Full Menu</span>
            <FontAwesomeIcon
              icon={faArrowRight}
              className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {SIGNATURES.map((item, idx) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.65, delay: idx * 0.1, ease: EASE }}
              whileHover={{ scale: 1.03 }}
              className="group relative h-[430px] rounded-2xl overflow-hidden border border-[#3A2E26] bg-[#1C1613] hover:border-[#D99B52]/70 hover:shadow-[0_18px_50px_rgba(217,155,82,0.16)] transition-all duration-300"
            >
              <img
                src={item.image}
                alt={item.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#120E0C] via-[#120E0C]/75 to-transparent"
              />

              {/* Top pill */}
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel border border-[#D99B52]/30 text-[11px] font-mono uppercase tracking-wider text-[#E8B77A]">
                <FontAwesomeIcon icon={item.icon} className="w-3 h-3 text-[#D99B52]" />
                <span>{item.subtitle}</span>
              </div>

              {/* Bottom Content */}
              <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col gap-2.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#D99B52]">
                  {item.note}
                </p>
                <h3 className="font-display text-2xl font-semibold text-[#F5EFE6]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#C8B9A6] leading-relaxed">
                  {item.description}
                </p>
                <Link
                  href="/menu"
                  className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-[#D99B52] group-hover:text-[#E8B77A] transition-colors"
                >
                  <span>Explore Menu</span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1.5"
                  />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* 3. ATMOSPHERE & DETAILS SPLIT BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Espresso Bar Image */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#3A2E26] aspect-[4/3] group"
          >
            <img
              src={CAFE_IMAGES.barCounter}
              alt="Espresso bar and greenery counter at Urban Bites Café"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#120E0C]/85 via-transparent to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 glass-panel rounded-xl px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D99B52]">
                  The Espresso Bar
                </p>
                <p className="text-sm font-medium text-[#F5EFE6]">
                  {CAFE_INFO.tagline}
                </p>
              </div>
              <span className="w-9 h-9 rounded-full bg-[#D99B52]/15 border border-[#D99B52]/40 flex items-center justify-center text-[#D99B52] shrink-0">
                <FontAwesomeIcon icon={faMugHot} className="w-4 h-4" />
              </span>
            </div>
          </motion.div>

          {/* Right: Story + Icon Grid */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <span className="eyebrow mb-3">Atmosphere &amp; Details</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5EFE6] leading-tight">
                Warm Lighting. Slow Pours. Honest Food.
              </h2>
              <div className="rule mt-5" />
            </div>

            <p className="text-[#C8B9A6] leading-relaxed">
              Designed as a calm refuge from the rush outside, {CAFE_INFO.name} brings together
              amber-lit booths, the aroma of freshly ground beans, and a kitchen that turns out
              crisp toasts and delicate bakes all day long.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {[
                {
                  icon: faClock,
                  title: 'Opening Hours',
                  value: `Weekdays: ${CAFE_INFO.hours.weekday}`,
                  sub: `Weekends: ${CAFE_INFO.hours.weekend}`,
                },
                {
                  icon: faLocationDot,
                  title: 'Location',
                  value: CAFE_INFO.address,
                  sub: 'Easy street parking nearby',
                },
                {
                  icon: faUtensils,
                  title: 'Dine-In & Delivery',
                  value: 'Cozy Booths & Quick Pickup',
                  sub: 'Order online in seconds',
                },
                {
                  icon: faPhone,
                  title: 'Talk to Us',
                  value: CAFE_INFO.phone,
                  sub: CAFE_INFO.email,
                },
              ].map((detail) => (
                <div
                  key={detail.title}
                  className="p-4 rounded-xl bg-[#1C1613] border border-[#3A2E26] hover:border-[#D99B52]/60 transition-colors duration-200"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#D99B52]/12 border border-[#D99B52]/30 flex items-center justify-center text-[#D99B52] mb-3">
                    <FontAwesomeIcon icon={detail.icon} className="w-4 h-4" />
                  </div>
                  <h4 className="text-sm font-semibold text-[#F5EFE6] mb-1">
                    {detail.title}
                  </h4>
                  <p className="text-xs text-[#C8B9A6] font-mono leading-relaxed">
                    {detail.value}
                  </p>
                  <p className="text-xs text-[#9D8B7E] mt-0.5">{detail.sub}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. FULL-BLEED QUOTE BREAK */}
      <section
        ref={quoteRef}
        className="relative py-28 lg:py-36 overflow-hidden border-y border-[#3A2E26]/80"
      >
        <motion.div
          style={{ y: quoteImgY }}
          className="absolute inset-0 -top-12 -bottom-12 will-change-transform"
        >
          <img
            src={CAFE_IMAGES.doorway}
            alt="Urban Bites Café evening glow"
            className="w-full h-full object-cover blur-[2px] scale-105"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#120E0C]/78"
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#D99B52]/15 border border-[#D99B52]/35 text-[#D99B52] mb-6">
            <FontAwesomeIcon icon={faQuoteLeft} className="w-5 h-5" />
          </div>
          <blockquote className="pull-quote text-3xl sm:text-4xl lg:text-5xl text-[#F5EFE6] mb-6">
            &ldquo;Good food, slow coffee, warm company. That&rsquo;s our promise.&rdquo;
          </blockquote>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#D99B52]">
            &mdash; The Urban Bites Roastery
          </p>
        </motion.div>
      </section>

      {/* 5. THE CRAFT BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 order-2 lg:order-1 space-y-6"
          >
            <span className="eyebrow">
              <FontAwesomeIcon icon={faSeedling} className="w-3 h-3" />
              {CAFE_INFO.tagline}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5EFE6] leading-tight">
              Ethically Sourced. Freshly Baked Daily.
            </h2>
            <div className="rule" />
            <p className="text-[#C8B9A6] leading-relaxed">
              Every morning starts before sunrise. We dial in single-origin espresso pulled from
              sustainably farmed estates while our bakers pull trays of golden bread toast,
              croissants, and pastries straight from the oven.
            </p>
            <div className="grid grid-cols-3 gap-4 py-2">
              {[
                { label: 'Single Origin', icon: faLeaf, val: '100%' },
                { label: 'Roasted Weekly', icon: faFire, val: 'Small Batch' },
                { label: 'Baked Fresh', icon: faClock, val: 'Every Dawn' },
              ].map((pill) => (
                <div
                  key={pill.label}
                  className="p-3.5 rounded-xl bg-[#1C1613] border border-[#3A2E26] text-center"
                >
                  <FontAwesomeIcon
                    icon={pill.icon}
                    className="w-4 h-4 text-[#D99B52] mb-2"
                  />
                  <div className="font-mono text-xs sm:text-sm font-semibold text-[#F5EFE6]">
                    {pill.val}
                  </div>
                  <div className="text-[11px] text-[#9D8B7E] mt-0.5">{pill.label}</div>
                </div>
              ))}
            </div>
            <Link
              href="/about"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-[#D99B52] hover:text-[#E8B77A] transition-colors"
            >
              <span>Read Our Full Story</span>
              <FontAwesomeIcon
                icon={faArrowRight}
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 order-1 lg:order-2 relative rounded-2xl overflow-hidden border border-[#3A2E26] aspect-[4/3] group"
          >
            <img
              src={CAFE_IMAGES.cupLatte}
              alt="Freshly poured specialty latte in matte black cup"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#120E0C]/70 via-transparent to-transparent"
            />
          </motion.div>
        </div>
      </section>

      {/* 6. READY TO ORDER CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.75, ease: EASE }}
          className="relative overflow-hidden rounded-3xl border border-[#D99B52]/35 bg-[#1C1613] px-6 py-16 sm:px-12 lg:py-20 text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,155,82,0.18)_0%,transparent_65%)]"
          />
          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <span className="eyebrow justify-center">{CAFE_INFO.tagline}</span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5EFE6]">
              Ready to Order?
            </h2>
            <p className="font-serif italic text-xl sm:text-2xl text-[#C8B9A6]">
              Freshly pulled. Baked warm. Delivered fast.
            </p>
            <div className="pt-3">
              <Link
                href="/menu"
                className="group inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-[#D99B52] text-[#120E0C] font-semibold text-base hover:bg-[#E8B77A] hover:shadow-[0_0_32px_rgba(217,155,82,0.45)] transition-all duration-300"
              >
                <span>Browse the Menu</span>
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
