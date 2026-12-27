/**
Smooth scrolling, unless the user asked for less motion.
*/
export const getScrollBehavior = (): ScrollBehavior =>
	matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
