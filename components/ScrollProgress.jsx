'use client';

import { useScroll, useSpring, motion } from 'framer-motion';

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.12,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-[76px] left-0 right-0 h-[2px] bg-gradient-to-r from-[#D99B52]/20 via-[#D99B52] to-[#E8B77A] z-50 origin-left pointer-events-none"
      style={{ scaleX }}
    />
  );
}
