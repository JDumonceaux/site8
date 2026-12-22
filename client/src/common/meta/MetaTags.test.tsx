import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Meta from "./Meta";
import { buildMetaTags, type MetaProps } from "./MetaTags";

afterEach(cleanup);

// Elements are inspected rather than rendered, because a live refresh tag
// would reload the test page.
const describeTags = (properties: MetaProps): unknown[] =>
	buildMetaTags(properties).map(({ props, type }) => ({ props, type }));

const meta = (props: Record<string, string>): unknown => ({
	props,
	type: "meta",
});
const named = (name: string): unknown => meta({ content: "value", name });
const property = (name: string): unknown =>
	meta({ content: "value", property: name });
const httpEquiv = (name: string): unknown =>
	meta({ content: "value", httpEquiv: name });
const link = (rel: string): unknown => ({
	props: { href: "value", rel },
	type: "link",
});

const EXPECTED_TAGS = {
	appleMobileWebAppCapable: [named("apple-mobile-web-app-capable")],
	appleTouchIcon: [link("apple-touch-icon")],
	author: [named("author")],
	canonical: [link("canonical")],
	charset: [meta({ charSet: "value" })],
	contentLanguage: [httpEquiv("Content-Language")],
	description: [
		named("description"),
		property("og:description"),
		named("twitter:description"),
	],
	googleSiteVerification: [named("google-site-verification")],
	keywords: [named("keywords")],
	manifest: [link("manifest")],
	mobileWebAppCapable: [named("mobile-web-app-capable")],
	msTileColor: [named("msapplication-TileColor")],
	msTileImage: [named("msapplication-TileImage")],
	name: [named("twitter:creator")],
	ogImage: [property("og:image"), named("twitter:image")],
	ogLocale: [property("og:locale")],
	ogUrl: [property("og:url")],
	refresh: [httpEquiv("refresh")],
	robots: [named("robots")],
	siteName: [property("og:site_name")],
	themeColor: [named("theme-color")],
	title: [
		{ props: { children: "value" }, type: "title" },
		property("og:title"),
		named("twitter:title"),
	],
	twitterImageAlt: [named("twitter:image:alt")],
	twitterSite: [named("twitter:site")],
	type: [property("og:type"), named("twitter:card")],
	viewport: [named("viewport")],
	xUaCompatible: [httpEquiv("X-UA-Compatible")],
	yandexVerification: [named("yandex-verification")],
} satisfies Record<keyof MetaProps, unknown[]>;

describe("buildMetaTags", () => {
	it.each(Object.entries(EXPECTED_TAGS))(
		"builds the tags for %s",
		(key, tags) => {
			expect(describeTags({ [key]: "value" })).toEqual(tags);
		},
	);

	it("skips missing and empty values", () => {
		expect(buildMetaTags({})).toEqual([]);
		expect(buildMetaTags({ author: undefined, title: "" })).toEqual([]);
	});

	it("gives every tag a unique key when all values are set", () => {
		const all = Object.fromEntries(
			Object.keys(EXPECTED_TAGS).map((key) => [key, "value"]),
		);
		const keys = buildMetaTags(all).map(({ key }) => key);
		expect(keys).toHaveLength(Object.values(EXPECTED_TAGS).flat().length);
		expect(new Set(keys).size).toBe(keys.length);
	});
});

describe("Meta", () => {
	it("adds the tags to the document head and removes them on unmount", async () => {
		const view = render(
			<Meta description="Family records" title="Roots test" />,
		);
		const selector = 'meta[name="description"][content="Family records"]';
		await waitFor(() => expect(document.title).toBe("Roots test"));
		expect(document.head.querySelector(selector)).toBeInTheDocument();

		view.unmount();
		await waitFor(() =>
			expect(document.head.querySelector(selector)).not.toBeInTheDocument(),
		);
	});
});
