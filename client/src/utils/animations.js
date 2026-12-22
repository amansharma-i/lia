// Disciplined motion tokens: one ease-out curve, short durations, transform/opacity only.
export const EASE_OUT = [0.22, 1, 0.36, 1];

export const transitions = {
  fast: { duration: 0.14, ease: EASE_OUT },
  default: { duration: 0.2, ease: EASE_OUT },
  enter: { duration: 0.36, ease: EASE_OUT },
};

export const variants = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: transitions.enter },
    exit: { opacity: 0, transition: transitions.fast },
  },
  slideUp: {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: transitions.enter },
    exit: { opacity: 0, y: -6, transition: transitions.fast },
  },
  slideRight: {
    initial: { opacity: 0, x: -10 },
    animate: { opacity: 1, x: 0, transition: transitions.enter },
    exit: { opacity: 0, x: 10, transition: transitions.fast },
  },
  scale: {
    hover: { transition: transitions.fast },
    tap: { scale: 0.98, transition: transitions.fast },
  },
  card: {
    hover: { transition: transitions.fast },
    tap: { scale: 0.99, transition: transitions.fast },
  },
  menuItem: {
    hover: { transition: transitions.fast },
    tap: { scale: 0.98, transition: transitions.fast },
  },
  kpiCard: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: transitions.enter },
    hover: { transition: transitions.fast },
    tap: { scale: 0.99, transition: transitions.fast },
  },
};
