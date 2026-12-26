import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "vitest/browser";
import { AppWrapper } from "../../../test/AppWrapper";
import CodeBlock from "./CodeBlock";

describe("CodeBlock", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	// Firefox and Safari have no "clipboard-write" permission to ask about.
	test("copies the code where the permission query is not supported", async () => {
		vi.spyOn(navigator.permissions, "query").mockRejectedValue(
			new TypeError("not a valid permission name"),
		);
		const writeText = vi
			.spyOn(navigator.clipboard, "writeText")
			.mockResolvedValue();
		render(<CodeBlock code="npm test" />, { wrapper: AppWrapper });

		await userEvent.click(
			screen.getByRole("button", { name: "Copy code to clipboard" }),
		);

		await waitFor(() => {
			expect(writeText).toHaveBeenCalledExactlyOnceWith("npm test");
		});
	});
});
