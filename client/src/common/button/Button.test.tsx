import { AddIcon } from "@common/icons";
import { cleanup, render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { SubmitEvent } from "react";
import styled from "styled-components";
import { vi } from "vitest";
import Button from "./Button";
import "@styles/main.css";
import "@styles/theme.css";

afterEach(cleanup);

describe("Material Expressive button", () => {
	it("defaults to a safe native button and retains Enter/Space activation", async () => {
		const onClick = vi.fn();
		const onSubmit = vi.fn((event: SubmitEvent<HTMLFormElement>) => {
			event.preventDefault();
		});
		const view = render(
			<form onSubmit={onSubmit}>
				<Button disabled={true}>Unavailable</Button>
				<Button onClick={onClick}>Save</Button>
				<Button type="submit">Submit</Button>
			</form>,
		);
		const button = view.getByRole("button", { name: "Save" });
		expect(button).toHaveAttribute("type", "button");
		expect(button).not.toHaveAttribute("aria-pressed");
		await userEvent.tab();
		expect(button).toHaveFocus();
		await userEvent.keyboard("{Enter} ");
		expect(onClick).toHaveBeenCalledTimes(2);
		expect(onSubmit).not.toHaveBeenCalled();
		await userEvent.click(view.getByRole("button", { name: "Submit" }));
		expect(onSubmit).toHaveBeenCalledTimes(1);
	});

	it.each([
		["primary", "filled"],
		["secondary", "tonal"],
		["ghost", "outlined"],
		["discreet", "text"],
	] as const)("keeps %s equivalent to %s", (alias, canonical) => {
		const view = render(
			<div style={{ colorScheme: "light" }}>
				<Button variant={alias}>Legacy</Button>
				<Button variant={canonical}>Material</Button>
			</div>,
		);
		const legacy = getComputedStyle(view.getByText("Legacy"));
		const material = getComputedStyle(view.getByText("Material"));
		expect(legacy.backgroundColor).toBe(material.backgroundColor);
		expect(legacy.color).toBe(material.color);
		expect(legacy.borderColor).toBe(material.borderColor);
	});

	it.each([
		{
			gap: 4,
			height: 32,
			iconSize: 20,
			outline: 1,
			padding: 12,
			radius: 12,
			size: "xs",
		},
		{
			gap: 8,
			height: 40,
			iconSize: 20,
			outline: 1,
			padding: 16,
			radius: 12,
			size: "sm",
		},
		{
			gap: 8,
			height: 56,
			iconSize: 24,
			outline: 1,
			padding: 24,
			radius: 16,
			size: "md",
		},
		{
			gap: 12,
			height: 96,
			iconSize: 32,
			outline: 2,
			padding: 48,
			radius: 28,
			size: "lg",
		},
		{
			gap: 16,
			height: 136,
			iconSize: 40,
			outline: 3,
			padding: 64,
			radius: 28,
			size: "xl",
		},
	] as const)(
		"renders $size visual geometry and expands its effective target to at least 48px",
		({ gap, height, iconSize, outline, padding, radius, size }) => {
			const view = render(
				<div style={{ padding: 32 }}>
					<Button shape="square" size={size} variant="outlined">
						<AddIcon isAriaHidden={true} />
						Add
					</Button>
				</div>,
			);
			const button = view.getByRole("button");
			const icon = button.querySelector("svg");
			if (!icon) throw new Error("Button icon is missing");
			const style = getComputedStyle(button);
			expect(button.getBoundingClientRect().height).toBe(height);
			expect(icon.getBoundingClientRect().width).toBe(iconSize);
			expect(style.paddingInlineStart).toBe(`${padding}px`);
			expect(style.gap).toBe(`${gap}px`);
			expect(style.borderRadius).toBe(`${radius}px`);
			expect(style.borderWidth).toBe(`${outline}px`);
			const rect = button.getBoundingClientRect();
			const targetTop = rect.top + Math.min(0, (height - 48) / 2);
			expect(
				document.elementFromPoint(rect.x + rect.width / 2, targetTop + 1),
			).toBe(button);
			expect(
				document.elementFromPoint(
					rect.x + rect.width / 2,
					targetTop + Math.max(48, height) - 1,
				),
			).toBe(button);
		},
	);

	it("honors explicit aria-pressed over legacy state and changes controlled toggle colors/shapes", async () => {
		const view = render(
			<Button $selected={true} aria-pressed={false} variant="filled">
				Include
			</Button>,
		);
		const button = view.getByRole("button");
		button.style.setProperty("--md-sys-color-primary", "rgb(10, 80, 50)");
		button.style.setProperty("--md-sys-color-on-primary", "rgb(255, 255, 255)");
		button.style.setProperty(
			"--md-sys-color-surface-container",
			"rgb(240, 245, 240)",
		);
		button.style.setProperty(
			"--md-sys-color-on-surface-variant",
			"rgb(60, 70, 65)",
		);
		expect(button).toHaveAttribute("aria-pressed", "false");
		await waitFor(() =>
			expect(getComputedStyle(button).backgroundColor).toBe(
				"rgb(240, 245, 240)",
			),
		);
		await userEvent.click(button);
		expect(button).toHaveAttribute("aria-pressed", "false");
		view.rerender(
			<Button $selected={true} variant="filled">
				Include
			</Button>,
		);
		expect(button).toHaveAttribute("aria-pressed", "true");
		await waitFor(() => {
			expect(getComputedStyle(button).backgroundColor).toBe("rgb(10, 80, 50)");
			expect(getComputedStyle(button).borderRadius).toBe("12px");
		});
		view.rerender(
			<Button $active={false} shape="square" variant="filled">
				Include
			</Button>,
		);
		await waitFor(() =>
			expect(getComputedStyle(button).borderRadius).toBe("12px"),
		);
		view.rerender(
			<Button aria-pressed={true} shape="square" variant="filled">
				Include
			</Button>,
		);
		await waitFor(() =>
			expect(getComputedStyle(button).borderRadius).toBe("20px"),
		);
	});

	it("retains text-toggle semantics without introducing nonstandard toggle color/shape swaps", () => {
		const view = render(
			<Button $active={true} variant="text">
				Toggle
			</Button>,
		);
		const button = view.getByRole("button");
		expect(button).toHaveAttribute("aria-pressed", "true");
		expect(getComputedStyle(button).backgroundColor).toBe("rgba(0, 0, 0, 0)");
		expect(getComputedStyle(button).borderRadius).toBe("20px");
	});

	it("dims disabled container/content independently and suppresses activation", async () => {
		const onClick = vi.fn();
		const view = render(
			<Button disabled={true} onClick={onClick} variant="elevated">
				Unavailable
			</Button>,
		);
		const button = view.getByRole("button");
		button.style.setProperty("--md-sys-color-on-surface", "rgb(0, 0, 0)");
		const style = getComputedStyle(button);
		expect(style.opacity).toBe("1");
		await waitFor(() => {
			expect(style.backgroundColor).toBe("color(srgb 0 0 0 / 0.1)");
			expect(style.color).toBe("color(srgb 0 0 0 / 0.38)");
		});
		expect(style.boxShadow).toBe("none");
		await userEvent.click(button);
		expect(onClick).not.toHaveBeenCalled();
		expect(getComputedStyle(button, "::after").opacity).toBe("0");
	});

	it("allows styled consumers to override dimensions while retaining full labels and text growth", () => {
		const CompactButton = styled(Button)`
			min-height: 0;
			min-width: 0;
			padding: 0;
		`;
		const view = render(
			<>
				<CompactButton>Compact</CompactButton>
				<Button size="xs">Enlarged label</Button>
			</>,
		);
		expect(getComputedStyle(view.getByText("Compact")).minHeight).toBe("0px");
		const enlarged = view.getByText("Enlarged label");
		enlarged.style.fontSize = "28px";
		expect(enlarged.getBoundingClientRect().height).toBeGreaterThan(40);
		const labelRange = document.createRange();
		labelRange.selectNodeContents(enlarged);
		expect(labelRange.getBoundingClientRect().width).toBeLessThan(
			enlarged.getBoundingClientRect().width - 24,
		);
	});
});
