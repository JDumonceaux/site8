import indexHtml from "../../../index.html?raw";
import { buildMaterialColorCss } from "./colorScheme";
import "@styles/theme.css";

const DECLARED_ROLES = buildMaterialColorCss()
	.matchAll(/--md-sys-color-(?<role>[-a-z]+):/gu)
	.map(({ groups }) => groups?.role ?? "")
	.toArray();
const ROLES = [...new Set(DECLARED_ROLES)];

const resolveRole = (role: string, colorScheme: string): string => {
	const target = document.createElement("div");
	target.style.colorScheme = colorScheme;
	target.style.backgroundColor = `var(--md-sys-color-${role})`;
	document.body.append(target);
	const { backgroundColor } = getComputedStyle(target);
	target.remove();
	return backgroundColor;
};

describe("theme.css", () => {
	it("matches the generated Material color roles", async () => {
		await expect(buildMaterialColorCss()).toMatchFileSnapshot(
			"../../styles/theme.css",
		);
	});

	it("contains all 49 Material color roles at both contrast levels", () => {
		expect(ROLES).toHaveLength(49);
		expect(DECLARED_ROLES).toEqual([...ROLES, ...ROLES]);
	});

	it.each(ROLES)("resolves the %s role in both color schemes", (role) => {
		expect(resolveRole(role, "light")).toMatch(/^rgb\(/u);
		expect(resolveRole(role, "dark")).toMatch(/^rgb\(/u);
	});

	it.each([
		"primary",
		"surface",
		"surface-container",
		"surface-container-high",
		"surface-container-highest",
		"inverse-surface",
		"inverse-on-surface",
	])("uses different %s colors for light and dark", (role) => {
		expect(resolveRole(role, "light")).not.toBe(resolveRole(role, "dark"));
	});

	it("keeps the theme-color tags in index.html equal to the surface color", () => {
		const surface =
			/--md-sys-color-surface: light-dark\((?<light>#\w+), (?<dark>#\w+)\);/u.exec(
				buildMaterialColorCss(),
			)?.groups;
		const tags = [
			...new DOMParser()
				.parseFromString(indexHtml, "text/html")
				.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
		].map(({ content, media }) => [media, content]);

		expect(tags).toEqual([
			["(prefers-color-scheme: light)", surface?.light],
			["(prefers-color-scheme: dark)", surface?.dark],
		]);
	});
});
