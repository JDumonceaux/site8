import { expect, test } from "@playwright/test";
type M = { id: number; title?: string; type: string; url?: string; items?: M[] };
test("addresses", async ({ page, request }) => {
	test.setTimeout(200_000);
	const menu = (await (await request.get("http://localhost:3105/api/menus")).json()) as { items: M[] };
	const all: { id: number; type: string; title?: string; url?: string; path: string }[] = [];
	const walk = (xs: M[], p: string) => { for (const x of xs) { all.push({ id: x.id, type: x.type, title: x.title, url: x.url, path: p }); walk(x.items ?? [], p + " > " + x.title); } };
	walk(menu.items, "");
	const by = Map.groupBy(all.filter((x) => x.url), (x) => x.url!.toLowerCase());
	console.log("CLASHES", JSON.stringify([...by].filter(([, v]) => new Set(v.map((x) => x.id)).size > 1), null, 1));
	const want = [925, 2005, 39, 208, 48, 49, 74, 92, 194, 195, 196];
	for (const id of want) {
		const hits = all.filter((x) => x.id === id);
		for (const h of hits.slice(0, 2)) {
			if (!h.url) { console.log("ID", id, h.type, h.title, "NO URL", h.path); continue; }
			await page.goto(h.url);
			await page.waitForLoadState("networkidle");
			const h1 = await page.locator("h1").allInnerTexts();
			const len = (await page.locator("main").innerText()).length;
			console.log("ID", id, h.type, h.title, h.url, "| h1:", h1.join("/"), "| text", len, "|", h.path);
		}
		if (!hits.length) console.log("ID", id, "not in menu");
	}
	const yt = await request.get("http://localhost:3105/api/generic/3001");
	console.log("3001", yt.status(), (await yt.text()).includes("youtube"));
	const y = all.find((x) => x.id === 3001);
	if (y?.url) { await page.goto(y.url); const f = page.locator("iframe"); await expect(f).toHaveCount(1); await page.waitForTimeout(5000); const fr = page.frames().find((q) => q.url().includes("youtube")); console.log("YT", fr?.url(), (await fr?.locator("body").innerText().catch(() => "?"))?.slice(0, 200)); }
	await page.goto("/password/reset"); console.log("RESET", await page.locator("h1,h2").allInnerTexts(), await page.locator("label").allInnerTexts());
});
