import type { Places } from "@site8/shared";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Items from "./Items";

afterEach(cleanup);

// The shape GET /api/travel returns: each image carries its resolved src,
// alt and title, and urls use role.
const data: Places = {
	items: [
		{
			id: 7,
			images: [
				{
					alt: "Café Gerstner - Interior",
					id: 388,
					role: "primary",
					src: "/images/2025/travel/gerstner_interior.jpg",
					title: "Gerstner interior",
				},
			],
			name: "Café Gerstner",
			urls: [
				{
					name: "",
					role: "Official Website",
					url: "https://www.gerstner-konditorei.at/",
				},
				{ name: "Menu", role: "menu", url: "https://example.com/menu" },
			],
		},
	],
	metadata: { title: "Places" },
};

describe("Items", () => {
	it("shows each photo from the src the server sends", () => {
		render(<Items data={data} />);

		const image = screen.getByRole("img", { name: "Café Gerstner - Interior" });

		expect(image).toHaveAttribute(
			"src",
			"/images/2025/travel/gerstner_interior.jpg",
		);
		expect(image).toHaveAttribute("title", "Gerstner interior");
	});

	it("names a link by its url when the stored name is empty", () => {
		render(<Items data={data} />);

		expect(
			screen.getByRole("link", { name: "https://www.gerstner-konditorei.at/" }),
		).toHaveAttribute("href", "https://www.gerstner-konditorei.at/");
		expect(screen.getByRole("link", { name: "Menu" })).toBeInTheDocument();
	});

	it("labels each link with its role", () => {
		render(<Items data={data} />);

		const items = screen.getAllByRole("listitem").map((li) => li.textContent);

		expect(items).toContain(
			"Official Website https://www.gerstner-konditorei.at/",
		);
		expect(items).toContain("menu: Menu");
	});
});
