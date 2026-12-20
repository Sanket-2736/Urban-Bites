'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFire,
  faBreadSlice,
  faClock,
  faUsers,
  faCircleCheck,
  faLocationDot,
  faPhone,
  faEnvelope,
  faArrowRight,
  faMugHot,
  faSeedling,
} from '@fortawesome/free-solid-svg-icons';
import { CAFE_IMAGES, CAFE_INFO } from '@/config/cafeConfig';

const EASE = [0.22, 1, 0.36, 1];

const METRICS = [
  {
    icon: faFire,
    number: '500+',
    label: 'Roast Batches',
    desc: 'Small-batch single-origin beans roasted weekly for peak aroma.',
  },
  {
    icon: faBreadSlice,
    number: '200+',
    label: 'Daily Bakes',
    desc: 'Golden bread toasts, croissants, and pastries baked every morning.',
  },
  {
    icon: faClock,
    number: '5 min',
    label: 'Avg. Prep Time',
    desc: 'Handcrafted to order without ever rushing the extraction.',
  },
  {
    icon: faUsers,
    number: '1000+',
    label: 'Community Regulars',
    desc: 'Coffee lovers, remote makers, and late-evening regulars.',
  },
];

const AMENITIES = [
  'Complimentary high-speed Wi-Fi',
  'Warm booth seating with power outlets',
  'Quiet reading & focus corner',
  'Wheelchair-accessible entrance',
  'Pet-friendly evening patio',
];

export default function AboutPage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  return (
    <main className="bg-[#120E0C] text-[#F5EFE6] pt-[76px]">
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative h-[58vh] min-h-[420px] flex items-center justify-center overflow-hidden border-b border-[#3A2E26]"
      >
        <motion.div
          style={{ y: heroY }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={CAFE_IMAGES.booth}
            alt="Warm pendant-lit booth seating at Urban Bites Café"
            className="w-full h-full object-cover scale-105"
          />
        </motion.div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#120E0C] via-[#120E0C]/70 to-[#120E0C]/45"
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <span className="eyebrow justify-center mb-4">
            <FontAwesomeIcon icon={faMugHot} className="w-3 h-3" />
            {CAFE_INFO.tagline}
          </span>
          <h1 className="font-display text-5xl sm:text-6xl font-bold text-[#F5EFE6] mb-4">
            Our Story
          </h1>
          <p className="font-serif italic text-xl sm:text-2xl text-[#C8B9A6]">
            {CAFE_INFO.subtitle}
          </p>
        </motion.div>
      </section>

      {/* Editorial Narrative */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#3A2E26] aspect-[4/3] group"
          >
            <img
              src={CAFE_IMAGES.cupLatte}
              alt="Artisan matte black latte cup on wood table"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#120E0C]/70 via-transparent to-transparent"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 space-y-5"
          >
            <span className="eyebrow">
              <FontAwesomeIcon icon={faSeedling} className="w-3 h-3" />
              Sourcing &amp; Craft
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5EFE6]">
              The {CAFE_INFO.shortName} Beginning
            </h2>
            <div className="rule" />
            <p className="text-[#C8B9A6] leading-relaxed">
              {CAFE_INFO.name} was born from a quiet obsession: pairing honest, small-batch
              coffee with warm, handcrafted bites worth lingering over. What began as a corner
              espresso counter has evolved into an amber-lit sanctuary for conversation and craft.
            </p>
            <p className="text-[#C8B9A6] leading-relaxed">
              We partner with ethical, sustainable estates to source seasonal lots, roasting them
              lightly enough to preserve bright aromatics while developing deep caramel and cocoa
              sweetness in every espresso shot.
            </p>
            <p className="text-[#C8B9A6] leading-relaxed">
              Behind the counter, our kitchen bakes fresh bread toasts, flaky croissants, and
              artisan pastries every morning using cultured butter and local produce.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Craft Metrics */}
      <section className="bg-[#18120F] border-y border-[#3A2E26]/80 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="eyebrow justify-center mb-2">By The Numbers</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5EFE6]">
              Our Daily Rhythm
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {METRICS.map((metric, idx) => (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE }}
                whileHover={{ scale: 1.03 }}
                className="p-6 rounded-2xl bg-[#1C1613] border border-[#3A2E26] hover:border-[#D99B52]/60 transition-colors text-center"
              >
                <div className="w-11 h-11 mx-auto mb-4 rounded-xl bg-[#D99B52]/12 border border-[#D99B52]/30 flex items-center justify-center text-[#D99B52]">
                  <FontAwesomeIcon icon={metric.icon} className="w-5 h-5" />
                </div>
                <div className="font-mono tabular-nums text-3xl font-bold text-[#D99B52] mb-1">
                  {metric.number}
                </div>
                <h3 className="font-display text-lg font-semibold text-[#F5EFE6] mb-2">
                  {metric.label}
                </h3>
                <p className="text-xs text-[#9D8B7E] leading-relaxed">{metric.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Space & Baristas */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 space-y-24">
        {/* Our Space */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 space-y-5"
          >
            <span className="eyebrow">The Space</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5EFE6]">
              Designed for Unhurried Hours
            </h2>
            <div className="rule" />
            <p className="text-[#C8B9A6] leading-relaxed">
              Warm timber, soft pendant lighting, and greenery behind the espresso bar set the tone
              whether you are meeting old friends, sketching out a new idea, or savoring a quiet
              afternoon pour-over.
            </p>
            <ul className="space-y-3 pt-2">
              {AMENITIES.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-[#F5EFE6]">
                  <FontAwesomeIcon
                    icon={faCircleCheck}
                    className="w-4 h-4 text-[#D99B52] shrink-0"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#3A2E26] aspect-[4/3] group"
          >
            <img
              src={CAFE_IMAGES.barCounter}
              alt="Espresso bar and indoor greenery"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </motion.div>
        </div>

        {/* Our Baristas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 order-2 lg:order-1 rounded-2xl overflow-hidden border border-[#3A2E26] aspect-[4/3] group"
          >
            <img
              src={CAFE_IMAGES.latteart}
              alt="Overhead latte art crafted by our baristas"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 order-1 lg:order-2 space-y-5"
          >
            <span className="eyebrow">Our Baristas &amp; Bakers</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5EFE6]">
              Crafted by People Who Care
            </h2>
            <div className="rule" />
            <p className="text-[#C8B9A6] leading-relaxed">
              Every cup pulled and every toast plated reflects the care of our baristas and kitchen
              crew. We taste every dial-in each morning, experiment with seasonal infusions, and
              welcome every guest like a familiar face.
            </p>
            <blockquote className="border-l-2 border-[#D99B52] pl-5 py-1 font-serif italic text-xl text-[#E8B77A]">
              &ldquo;Hospitality is the quietest ingredient — and the one people remember longest.&rdquo;
            </blockquote>
          </motion.div>
        </div>
      </section>

      {/* Visit Us Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: faLocationDot,
              title: 'Location',
              lines: [CAFE_INFO.address],
            },
            {
              icon: faClock,
              title: 'Hours',
              lines: [
                `Weekdays: ${CAFE_INFO.hours.weekday}`,
                `Weekends: ${CAFE_INFO.hours.weekend}`,
              ],
            },
            {
              icon: faPhone,
              title: 'Direct Contact',
              lines: [CAFE_INFO.phone, CAFE_INFO.email],
            },
          ].map((card, idx) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6, delay: idx * 0.08, ease: EASE }}
              className="p-6 rounded-2xl bg-[#1C1613] border border-[#3A2E26] hover:border-[#D99B52]/60 transition-colors"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="w-9 h-9 rounded-lg bg-[#D99B52]/12 border border-[#D99B52]/30 flex items-center justify-center text-[#D99B52]">
                  <FontAwesomeIcon
                    icon={card.title === 'Direct Contact' ? faEnvelope : card.icon}
                    className="w-4 h-4"
                  />
                </span>
                <h3 className="font-display text-xl font-semibold text-[#F5EFE6]">
                  {card.title}
                </h3>
              </div>
              <div className="space-y-1 text-sm text-[#C8B9A6] font-mono">
                {card.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-[#D99B52]/35 bg-[#1C1613] px-6 py-16 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,155,82,0.16)_0%,transparent_65%)]"
          />
          <div className="relative z-10 max-w-xl mx-auto space-y-5">
            <span className="eyebrow justify-center">{CAFE_INFO.tagline}</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5EFE6]">
              Experience {CAFE_INFO.name} Today
            </h2>
            <p className="text-[#C8B9A6]">
              Drop by for an evening pour or order your favorites online.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/menu"
                className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A] transition-all"
              >
                <span>Explore Menu</span>
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
              <a
                href={`tel:${CAFE_INFO.phone}`}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl border border-[#3A2E26] text-[#F5EFE6] text-sm font-medium hover:border-[#D99B52] hover:text-[#D99B52] transition-all"
              >
                <FontAwesomeIcon icon={faPhone} className="w-3.5 h-3.5 text-[#D99B52]" />
                <span>Call Us</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
