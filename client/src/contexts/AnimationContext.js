// Context to manage smooth animations across LIA app with proper physics and proper energy damping
import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
const AnimationContext = createContext();

export const useAnimation = () => {
  const context = useContext(AnimationContext);
  if (!context) {
    throw new Error('useAnimation must be used within an AnimationProvider');
  }
  return context;
};
export const AnimationProvider = ({ children }) => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const MotionWrapper = ({ children, ...props }) => {
    if (prefersReducedMotion) {
      return children;
    }
    return <motion.div {...props}>{children}</motion.div>;
  };

  const animateTo = useCallback((element, to, options = {}) => {
    if (!window?.gsap) return Promise.resolve();
    return window.gsap.to(element, {
      duration: 0.3,
      ease: "power2.out",
      ...to,
      ...options,
    });
  }, []);

  const animateHover = useCallback((element) => {
    if (!window?.gsap) return;
    window.gsap.to(element, { scale: 1.02, y: -3, duration: 0.2, ease: "back.out(1.2)" });
  }, []);

  const animateTap = useCallback((element) => {
    if (!window?.gsap) return;
    window.gsap.to(element, { scale: 0.98, duration: 0.1, ease: "power2.in" });
  }, []);

  return (
    <AnimationContext.Provider
      value={{ prefersReducedMotion, MotionWrapper, animateTo, animateHover, animateTap }}
    >
      {children}
    </AnimationContext.Provider>
  );
};
export default AnimationContext;