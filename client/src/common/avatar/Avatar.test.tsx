import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import Avatar from "./Avatar";

afterEach(cleanup);

// The test server serves files from the client root, not from public/.
const IMAGE_URL = new URL("/public/favicon.svg", globalThis.location.origin)
	.href;

describe("Avatar", () => {
	it("shows uppercase initials from the alt text when there is no image", async () => {
		render(<Avatar alt="  jane   van doe " delayMs={0} />);
		expect(await screen.findByText("JVD")).toBeVisible();
		expect(screen.queryByRole("img")).not.toBeInTheDocument();
	});

	it("prefers custom children over initials", async () => {
		render(
			<Avatar alt="Jane Doe" delayMs={0}>
				<span>Custom</span>
			</Avatar>,
		);
		expect(await screen.findByText("Custom")).toBeVisible();
		expect(screen.queryByText("JD")).not.toBeInTheDocument();
	});

	it("shows the image with its alt text once it loads", async () => {
		render(<Avatar alt="Jane Doe" src={IMAGE_URL} />);
		expect(
			await screen.findByRole("img", { name: "Jane Doe" }),
		).toHaveAttribute("src", IMAGE_URL);
	});

	it("accepts an image path on this site", async () => {
		const { pathname } = new URL(IMAGE_URL);
		render(<Avatar alt="Jane Doe" src={pathname} />);
		expect(
			await screen.findByRole("img", { name: "Jane Doe" }),
		).toHaveAttribute("src", pathname);
	});

	it("names the image when no alt text is given", async () => {
		render(<Avatar src={IMAGE_URL} />);
		expect(await screen.findByRole("img", { name: "avatar" })).toBeVisible();
	});

	it.each([
		"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>",
		"//example.com/photo.png",
		"ftp://example.com/photo.png",
	])(
		"ignores a source that is not an http(s) URL or a path on this site: %s",
		(source) => {
			// With no fallback content, a rejected source leaves nothing to show.
			const { container } = render(<Avatar src={source} />);
			expect(container).toBeEmptyDOMElement();
		},
	);

	it("renders nothing without an image, name or children", () => {
		const { container, rerender } = render(<Avatar />);
		expect(container).toBeEmptyDOMElement();
		rerender(<Avatar alt="   " />);
		expect(container).toBeEmptyDOMElement();
	});

	it("applies the requested diameter", () => {
		render(<Avatar alt="Jane Doe" dataTestId="avatar" size={64} />);
		const bounds = screen.getByTestId("avatar").getBoundingClientRect();
		expect(bounds.width).toBe(64);
		expect(bounds.height).toBe(64);
	});
});
