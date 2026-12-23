import { sanitizeUrl } from "./helpersSecurity";

describe("sanitizeUrl", () => {
	it("keeps every safe link when called repeatedly", () => {
		const links = [
			"https://a.com/x",
			"https://b.com/y",
			"https://c.com/z",
			"/page/2",
			"/page/3",
		];

		expect(links.map((link) => sanitizeUrl(link))).toStrictEqual(links);
	});

	it("marks a script link as unsafe", () => {
		expect(sanitizeUrl("vbscript:msgbox(1)")).toBe("unsafe:vbscript:msgbox(1)");
	});

	it("returns about:blank for an empty link", () => {
		expect(sanitizeUrl("")).toBe("about:blank");
	});
});
