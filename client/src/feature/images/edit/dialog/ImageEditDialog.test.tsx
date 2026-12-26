import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ImageItem } from "@types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import ImageEditDialog from "./ImageEditDialog";

afterEach(cleanup);

const image: ImageItem = {
	currentFolder: "2025/art",
	description: "A red sky",
	isMatched: true,
	seq: 0,
	src: "/images/2025/art/sunset.jpg",
	title: "Sunset",
};

const renderDialog = (shownImage = image) => {
	const onClose = vi.fn<() => void>();
	const onSave = vi.fn();
	render(
		<QueryClientProvider client={new QueryClient()}>
			<ImageEditDialog
				availableFolders={["Art"]}
				image={shownImage}
				isOpen={true}
				onClose={onClose}
				onDelete={vi.fn()}
				onSave={onSave}
			/>
		</QueryClientProvider>,
	);
	return { onClose, onSave };
};

describe("ImageEditDialog", () => {
	it("lets the title be typed after clearing it", async () => {
		const { onSave } = renderDialog();
		const title = screen.getByRole("textbox", { name: /^Title/u });

		expect(title).not.toHaveAttribute("readonly");

		await userEvent.click(screen.getByRole("button", { name: "Clear title" }));
		await userEvent.type(title, "Red sunset");
		await userEvent.click(screen.getByRole("button", { name: "Save" }));

		expect(title).toHaveValue("Red sunset");
		expect(onSave).toHaveBeenCalledWith(
			image,
			"",
			"sunset.jpg",
			"A red sky",
			"Red sunset",
		);
	});

	it("leaves out a title made from the file name unless it was edited", async () => {
		const generated: ImageItem = { ...image, isTitleGenerated: true };
		const { onSave } = renderDialog(generated);

		await userEvent.click(screen.getByRole("button", { name: "Save" }));

		expect(onSave).toHaveBeenCalledWith(
			generated,
			"",
			"sunset.jpg",
			"A red sky",
			undefined,
		);
	});

	it("offers only folders the server can move the image to", () => {
		renderDialog();

		const options = [
			...screen.getByLabelText<HTMLSelectElement>("Target folder").options,
		].map((option) => option.value);

		expect(options).toContain("Art");
		expect(options).not.toContain(image.currentFolder);
	});

	it("closes with one Escape from the description box", async () => {
		const { onClose } = renderDialog();

		await userEvent.click(screen.getByRole("textbox", { name: "Description" }));
		await userEvent.keyboard("{Escape}");

		await waitFor(() => {
			expect(onClose).toHaveBeenCalledOnce();
		});
	});
});
