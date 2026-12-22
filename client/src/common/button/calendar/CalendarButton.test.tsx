import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import CalendarButton from "./CalendarButton";

afterEach(cleanup);

it("names its action and calls onClick", async () => {
	const onClick = vi.fn();
	render(<CalendarButton onClick={onClick} />);
	await userEvent.click(
		screen.getByRole("button", { name: "Open date picker" }),
	);
	expect(onClick).toHaveBeenCalledOnce();
	// The icon is decorative, so it must not add a second name.
	expect(screen.queryByRole("img")).not.toBeInTheDocument();
});
