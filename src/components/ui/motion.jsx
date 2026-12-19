// Shared animation utilities. MotionConfig (in main.jsx) applies reducedMotion="user" globally,
// so transform animations are disabled automatically for people who prefer reduced motion.
import { motion } from 'framer-motion';

export const ease = [0.22, 0.8, 0.2, 1];
export const spring = { type: 'spring', stiffness: 120, damping: 18, mass: 0.8 };
export const fade = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.45, ease } } };
export const stagger = (gap = 0.06) => ({ hidden: {}, show: { transition: { staggerChildren: gap } } });

// Fades children in once as they enter the viewport. Use sparingly.
export function Reveal({ children, className, gap = 0.06 }) {
  return (
    <motion.div className={className} variants={stagger(gap)} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-80px' }}>
      {children}
    </motion.div>
  );
}
