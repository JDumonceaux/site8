import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Card, { CardAction, CardActions, CardContent, CardHeader } from "./Card";
import "@styles/main.css";
import "@styles/theme.css";

describe("Card", () => {
	it.each([
		["elevated", "rgb(10, 20, 30)"],
		["filled", "rgb(40, 50, 60)"],
		["outlined", "rgb(70, 80, 90)"],
	] as const)("renders the %s surface", (variant, background) => {
		render(
			<div data-card-test="">
				<style>{`
					[data-card-test] {
						--md-sys-color-surface-container-low: rgb(10, 20, 30);
						--md-sys-color-surface-container-highest: rgb(40, 50, 60);
						--md-sys-color-surface: rgb(70, 80, 90);
						--md-sys-color-outline-variant: rgb(100, 110, 120);
					}
				`}</style>
				<Card aria-label="Details" as="aside" variant={variant}>
					<CardHeader>Details</CardHeader>
					<CardContent>Content</CardContent>
				</Card>
			</div>,
		);
		const card = screen.getByRole("complementary", { name: "Details" });
		const style = getComputedStyle(card);
		expect(style.backgroundColor).toBe(background);
		expect(style.borderRadius).toBe("12px");
		expect(style.borderTopColor).toBe(
			variant === "outlined" ? "rgb(100, 110, 120)" : "rgba(0, 0, 0, 0)",
		);
		expect(style.boxShadow === "none").toBe(variant !== "elevated");
	});

	it("keeps a non-actionable card out of the tab order while its controls work", async () => {
		const onSave = vi.fn();
		render(
			<Card aria-label="Editor" as="aside">
				<CardContent>Content</CardContent>
				<CardActions>
					<button onClick={onSave} type="button">
						Save
					</button>
				</CardActions>
			</Card>,
		);
		const user = userEvent.setup();
		await user.tab();
		expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
		await user.keyboard("{Enter}");
		expect(onSave).toHaveBeenCalledOnce();
	});

	it("supports keyboard activation and disabled whole-card actions", async () => {
		const onClick = vi.fn();
		const { rerender } = render(<CardAction onClick={onClick}>Go</CardAction>);
		const user = userEvent.setup();
		await user.tab();
		const action = screen.getByRole("button", { name: "Go" });
		expect(action).toHaveFocus();
		expect(action.getBoundingClientRect().width).toBeGreaterThanOrEqual(48);
		expect(action.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
		await user.keyboard("{Enter}[Space]");
		expect(onClick).toHaveBeenCalledTimes(2);
		rerender(
			<CardAction disabled={true} onClick={onClick}>
				Go
			</CardAction>,
		);
		await user.click(screen.getByRole("button", { name: "Go" }));
		expect(onClick).toHaveBeenCalledTimes(2);
	});
});
