import {
	argbFromHex,
	type DynamicColor,
	type DynamicScheme,
	Hct,
	hexFromArgb,
	MaterialDynamicColors,
	SchemeTonalSpot,
} from "@material/material-color-utilities";

const PRIMARY_SOURCE_COLOR = "#5c786e";

const MATERIAL_COLOR_ROLES = {
	background: (colors: MaterialDynamicColors) => colors.background(),
	error: (colors: MaterialDynamicColors) => colors.error(),
	errorContainer: (colors: MaterialDynamicColors) => colors.errorContainer(),
	inverseOnSurface: (colors: MaterialDynamicColors) =>
		colors.inverseOnSurface(),
	inversePrimary: (colors: MaterialDynamicColors) => colors.inversePrimary(),
	inverseSurface: (colors: MaterialDynamicColors) => colors.inverseSurface(),
	onBackground: (colors: MaterialDynamicColors) => colors.onBackground(),
	onError: (colors: MaterialDynamicColors) => colors.onError(),
	onErrorContainer: (colors: MaterialDynamicColors) =>
		colors.onErrorContainer(),
	onPrimary: (colors: MaterialDynamicColors) => colors.onPrimary(),
	onPrimaryContainer: (colors: MaterialDynamicColors) =>
		colors.onPrimaryContainer(),
	onPrimaryFixed: (colors: MaterialDynamicColors) => colors.onPrimaryFixed(),
	onPrimaryFixedVariant: (colors: MaterialDynamicColors) =>
		colors.onPrimaryFixedVariant(),
	onSecondary: (colors: MaterialDynamicColors) => colors.onSecondary(),
	onSecondaryContainer: (colors: MaterialDynamicColors) =>
		colors.onSecondaryContainer(),
	onSecondaryFixed: (colors: MaterialDynamicColors) =>
		colors.onSecondaryFixed(),
	onSecondaryFixedVariant: (colors: MaterialDynamicColors) =>
		colors.onSecondaryFixedVariant(),
	onSurface: (colors: MaterialDynamicColors) => colors.onSurface(),
	onSurfaceVariant: (colors: MaterialDynamicColors) =>
		colors.onSurfaceVariant(),
	onTertiary: (colors: MaterialDynamicColors) => colors.onTertiary(),
	onTertiaryContainer: (colors: MaterialDynamicColors) =>
		colors.onTertiaryContainer(),
	onTertiaryFixed: (colors: MaterialDynamicColors) => colors.onTertiaryFixed(),
	onTertiaryFixedVariant: (colors: MaterialDynamicColors) =>
		colors.onTertiaryFixedVariant(),
	outline: (colors: MaterialDynamicColors) => colors.outline(),
	outlineVariant: (colors: MaterialDynamicColors) => colors.outlineVariant(),
	primary: (colors: MaterialDynamicColors) => colors.primary(),
	primaryContainer: (colors: MaterialDynamicColors) =>
		colors.primaryContainer(),
	primaryFixed: (colors: MaterialDynamicColors) => colors.primaryFixed(),
	primaryFixedDim: (colors: MaterialDynamicColors) => colors.primaryFixedDim(),
	scrim: (colors: MaterialDynamicColors) => colors.scrim(),
	secondary: (colors: MaterialDynamicColors) => colors.secondary(),
	secondaryContainer: (colors: MaterialDynamicColors) =>
		colors.secondaryContainer(),
	secondaryFixed: (colors: MaterialDynamicColors) => colors.secondaryFixed(),
	secondaryFixedDim: (colors: MaterialDynamicColors) =>
		colors.secondaryFixedDim(),
	shadow: (colors: MaterialDynamicColors) => colors.shadow(),
	surface: (colors: MaterialDynamicColors) => colors.surface(),
	surfaceBright: (colors: MaterialDynamicColors) => colors.surfaceBright(),
	surfaceContainer: (colors: MaterialDynamicColors) =>
		colors.surfaceContainer(),
	surfaceContainerHigh: (colors: MaterialDynamicColors) =>
		colors.surfaceContainerHigh(),
	surfaceContainerHighest: (colors: MaterialDynamicColors) =>
		colors.surfaceContainerHighest(),
	surfaceContainerLow: (colors: MaterialDynamicColors) =>
		colors.surfaceContainerLow(),
	surfaceContainerLowest: (colors: MaterialDynamicColors) =>
		colors.surfaceContainerLowest(),
	surfaceDim: (colors: MaterialDynamicColors) => colors.surfaceDim(),
	surfaceTint: (colors: MaterialDynamicColors) => colors.surfaceTint(),
	surfaceVariant: (colors: MaterialDynamicColors) => colors.surfaceVariant(),
	tertiary: (colors: MaterialDynamicColors) => colors.tertiary(),
	tertiaryContainer: (colors: MaterialDynamicColors) =>
		colors.tertiaryContainer(),
	tertiaryFixed: (colors: MaterialDynamicColors) => colors.tertiaryFixed(),
	tertiaryFixedDim: (colors: MaterialDynamicColors) =>
		colors.tertiaryFixedDim(),
} satisfies Record<string, (colors: MaterialDynamicColors) => DynamicColor>;
const MATERIAL_COLORS = new MaterialDynamicColors();
const PRIMARY_SOURCE_ARGB = argbFromHex(PRIMARY_SOURCE_COLOR);
// Material contrast levels: 0 is standard and 1 is high.
const createScheme = (isDark: boolean, contrastLevel: number): DynamicScheme =>
	new SchemeTonalSpot(Hct.fromInt(PRIMARY_SOURCE_ARGB), isDark, contrastLevel);

const toCssRoleName = (role: string): string =>
	role.replaceAll(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`);

const getRoleValue = (
	scheme: DynamicScheme,
	getColor: (colors: MaterialDynamicColors) => DynamicColor,
): string => hexFromArgb(getColor(MATERIAL_COLORS).getArgb(scheme));

const buildDeclarations = (contrastLevel: number): string[] => {
	const light = createScheme(false, contrastLevel);
	const dark = createScheme(true, contrastLevel);

	return Object.entries(MATERIAL_COLOR_ROLES).map(
		([role, getColor]) =>
			`--md-sys-color-${toCssRoleName(role)}: light-dark(${getRoleValue(light, getColor)}, ${getRoleValue(dark, getColor)});`,
	);
};

/**
 * Builds the contents of src/styles/theme.css. The app loads that file, not this
 * module. After a change here, update it with `npx vitest run src/lib/theme -u`,
 * then `npx biome check --write src/styles/theme.css`.
 */
export const buildMaterialColorCss = (): string =>
	[
		"/* Generated from src/lib/theme/colorScheme.ts. Do not edit. */",
		":root {",
		...buildDeclarations(0).map((line) => `\t${line}`),
		"}",
		"",
		"@media (prefers-contrast: more) {",
		"\t:root {",
		...buildDeclarations(1).map((line) => `\t\t${line}`),
		"\t}",
		"}",
		"",
	].join("\n");
