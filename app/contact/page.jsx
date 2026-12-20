'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLocationDot,
  faPhone,
  faEnvelope,
  faClock,
  faSpinner,
  faCircleCheck,
  faCircleExclamation,
  faPaperPlane,
  faMap,
} from '@fortawesome/free-solid-svg-icons';
import {
  faInstagram,
  faFacebookF,
  faXTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import { CAFE_INFO, CAFE_IMAGES } from '@/config/cafeConfig';

const EASE = [0.22, 1, 0.36, 1];

const SOCIAL_LINKS = [
  { label: 'Instagram', href: CAFE_INFO.social.instagram, icon: faInstagram },
  { label: 'Facebook', href: CAFE_INFO.social.facebook, icon: faFacebookF },
  { label: 'X (Twitter)', href: CAFE_INFO.social.twitter, icon: faXTwitter },
  { label: 'YouTube', href: CAFE_INFO.social.youtube, icon: faYoutube },
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry',
    message: '',
    botcheck: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Honeypot spam protection
    if (formData.botcheck) {
      setSubmitted(true);
      setLoading(false);
      return;
    }

    const accessKey =
      process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || 'YOUR_ACCESS_KEY_HERE';

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message,
          botcheck: formData.botcheck,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSubmitted(true);
        setFormData({
          name: '',
          email: '',
          subject: 'General Inquiry',
          message: '',
          botcheck: '',
        });
      } else {
        setError(
          data.message || 'Failed to send your message. Please try again shortly.'
        );
      }
    } catch (err) {
      console.error('Form submit error:', err);
      setError('A network error occurred. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#120E0C] text-[#F5EFE6] pt-[76px]">
      {/* Hero Banner */}
      <section className="relative h-[42vh] min-h-[300px] flex items-center justify-center overflow-hidden border-b border-[#3A2E26]">
        <img
          src={CAFE_IMAGES.barLandscape}
          alt="Urban Bites Café bar counter"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#120E0C] via-[#120E0C]/75 to-[#120E0C]/45"
        />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EASE }}
          className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
        >
          <span className="eyebrow justify-center mb-3">{CAFE_INFO.tagline}</span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#F5EFE6] mb-3">
            Get in Touch
          </h1>
          <p className="font-serif italic text-xl text-[#C8B9A6]">
            Questions, catering inquiries, or just saying hello — we&rsquo;re listening.
          </p>
        </motion.div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Side Panel: Contact Details & Map Placeholder */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="lg:col-span-5 space-y-6"
          >
            <div>
              <span className="eyebrow mb-2">Visit Us</span>
              <h2 className="font-display text-3xl font-bold text-[#F5EFE6]">
                Café Details
              </h2>
              <div className="rule mt-4" />
            </div>

            <div className="space-y-4">
              {[
                {
                  icon: faLocationDot,
                  title: 'Location',
                  content: CAFE_INFO.address,
                },
                {
                  icon: faPhone,
                  title: 'Phone',
                  content: CAFE_INFO.phone,
                  href: `tel:${CAFE_INFO.phone}`,
                  mono: true,
                },
                {
                  icon: faEnvelope,
                  title: 'Email',
                  content: CAFE_INFO.email,
                  href: `mailto:${CAFE_INFO.email}`,
                },
                {
                  icon: faClock,
                  title: 'Opening Hours',
                  content: `Weekdays: ${CAFE_INFO.hours.weekday}\nWeekends: ${CAFE_INFO.hours.weekend}`,
                  mono: true,
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 p-4 rounded-xl bg-[#1C1613] border border-[#3A2E26] hover:border-[#D99B52]/50 transition-colors"
                >
                  <span className="w-10 h-10 rounded-lg bg-[#D99B52]/12 border border-[#D99B52]/30 flex items-center justify-center text-[#D99B52] shrink-0">
                    <FontAwesomeIcon icon={item.icon} className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#F5EFE6] mb-1">
                      {item.title}
                    </h3>
                    {item.href ? (
                      <a
                        href={item.href}
                        className={`text-sm text-[#C8B9A6] hover:text-[#D99B52] transition-colors break-all ${
                          item.mono ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {item.content}
                      </a>
                    ) : (
                      <p
                        className={`text-sm text-[#C8B9A6] whitespace-pre-line ${
                          item.mono ? 'font-mono tabular-nums text-xs leading-relaxed' : ''
                        }`}
                      >
                        {item.content}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Map Placeholder Card */}
            <div className="relative overflow-hidden rounded-2xl border border-[#3A2E26] bg-[#1C1613] h-52 group">
              <img
                src={CAFE_IMAGES.doorway}
                alt="Location preview for Urban Bites Café"
                className="w-full h-full object-cover opacity-35 transition-transform duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#120E0C]/95 via-[#120E0C]/60 to-transparent"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                <div className="w-12 h-12 rounded-full bg-[#D99B52]/20 border border-[#D99B52]/50 flex items-center justify-center text-[#D99B52] mb-3 shadow-[0_0_24px_rgba(217,155,82,0.28)]">
                  <FontAwesomeIcon icon={faMap} className="w-5 h-5" />
                </div>
                <p className="font-display text-lg font-semibold text-[#F5EFE6]">
                  {CAFE_INFO.name}
                </p>
                <p className="text-xs text-[#C8B9A6] mt-1 max-w-xs">
                  {CAFE_INFO.address}
                </p>
              </div>
            </div>

            {/* Social Links */}
            <div className="pt-2">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#D99B52] mb-3">
                Connect With Us
              </p>
              <div className="flex items-center gap-3">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-10 h-10 rounded-full bg-[#1C1613] border border-[#3A2E26] flex items-center justify-center text-[#C8B9A6] hover:bg-[#D99B52] hover:border-[#D99B52] hover:text-[#120E0C] hover:scale-105 transition-all"
                  >
                    <FontAwesomeIcon icon={social.icon} className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
          </motion.aside>

          {/* Contact Form (Web3Forms) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.7, ease: EASE }}
            className="lg:col-span-7 glass-panel rounded-2xl p-6 sm:p-8 lg:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
          >
            <div className="mb-8">
              <span className="eyebrow mb-2">Write to Us</span>
              <h2 className="font-display text-3xl font-bold text-[#F5EFE6]">
                Send a Message
              </h2>
              <p className="text-sm text-[#9D8B7E] mt-2">
                We respond to every note within one business day.
              </p>
            </div>

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  className="py-12 px-4 text-center space-y-4"
                >
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                    <FontAwesomeIcon icon={faCircleCheck} className="w-8 h-8" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#F5EFE6]">
                    Thank you for reaching out!
                  </h3>
                  <p className="text-sm text-[#C8B9A6] max-w-md mx-auto leading-relaxed">
                    We&rsquo;ve received your message and our team at {CAFE_INFO.name} will
                    get back to you soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A] transition-colors"
                  >
                    Send Another Message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-start gap-3 p-4 rounded-xl bg-[#2C1717] border border-red-500/40 text-red-200 text-sm"
                    >
                      <FontAwesomeIcon
                        icon={faCircleExclamation}
                        className="w-4 h-4 text-red-400 mt-0.5 shrink-0"
                      />
                      <span>{error}</span>
                    </motion.div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="name"
                        className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-2"
                      >
                        Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="Your full name"
                        className="w-full px-4 py-3 rounded-xl bg-[#120E0C]/80 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-2"
                      >
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="you@example.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#120E0C]/80 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="subject"
                      className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-2"
                    >
                      Subject
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl bg-[#120E0C] border border-[#3A2E26] text-[#F5EFE6] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Catering Request">Catering Request</option>
                      <option value="Feedback">Feedback</option>
                      <option value="Business Proposal">Business Proposal</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block font-mono text-xs uppercase tracking-wider text-[#C8B9A6] mb-2"
                    >
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      placeholder="Tell us what's on your mind..."
                      className="w-full px-4 py-3 rounded-xl bg-[#120E0C]/80 border border-[#3A2E26] text-[#F5EFE6] placeholder:text-[#6B5847] text-sm focus:border-[#D99B52] focus:ring-1 focus:ring-[#D99B52] outline-none transition-colors resize-y"
                    />
                  </div>

                  {/* Honeypot Anti-Spam Field */}
                  <input
                    type="checkbox"
                    name="botcheck"
                    checked={Boolean(formData.botcheck)}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        botcheck: e.target.checked ? '1' : '',
                      }))
                    }
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#D99B52] text-[#120E0C] font-semibold text-sm hover:bg-[#E8B77A] hover:shadow-[0_0_24px_rgba(217,155,82,0.35)] disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                  >
                    <FontAwesomeIcon
                      icon={loading ? faSpinner : faPaperPlane}
                      spin={loading}
                      className="w-4 h-4"
                    />
                    <span>{loading ? 'Sending Message...' : 'Send Message'}</span>
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
