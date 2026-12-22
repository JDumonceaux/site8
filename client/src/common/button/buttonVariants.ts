export const MATERIAL_VARIANTS = [
	"elevated",
	"filled",
	"tonal",
	"outlined",
	"text",
] as const;
export type MaterialVariant = (typeof MATERIAL_VARIANTS)[number];

// Existing names remain supported as Material color-style aliases.
export const VARIANTS = [
	"discreet",
	"ghost",
	"secondary",
	"primary",
	...MATERIAL_VARIANTS,
] as const;
export type Variant = (typeof VARIANTS)[number];

// Allowed size options for Button
export const SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
export type Size = (typeof SIZES)[number];

export const SHAPES = ["round", "square"] as const;
export type Shape = (typeof SHAPES)[number];
