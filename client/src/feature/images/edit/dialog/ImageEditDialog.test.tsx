import type { ImageUpdateInput } from "@site8/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ImageItem } from "@types";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import ImageEditDialog from "./ImageEditDialog";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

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
	const onDelete = vi.fn<(deletedImage: ImageItem) => void>();
	const onSave = vi.fn<(changes: ImageUpdateInput) => void>();
	render(
		<QueryClientProvider client={new QueryClient()}>
			<ImageEditDialog
				availableFolders={["Art"]}
				image={shownImage}
				isOpen={true}
				onClose={onClose}
				onDelete={onDelete}
				onSave={onSave}
			/>
		</QueryClientProvider>,
	);
	return { onClose, onDelete, onSave };
};

describe("ImageEditDialog", () => {
	it("lets the title be typed after clearing it, and saves only that", async () => {
		const { onSave } = renderDialog();
		const title = screen.getByRole("textbox", { name: /^Title/u });

		expect(title).not.toHaveAttribute("readonly");

		await userEvent.click(screen.getByRole("button", { name: "Clear title" }));
		await userEvent.type(title, "Red sunset");
		await userEvent.click(screen.getByRole("button", { name: "Save" }));

		expect(title).toHaveValue("Red sunset");
		expect(onSave).toHaveBeenCalledExactlyOnceWith({
			src: image.src,
			targetFileName: "sunset.jpg",
			title: "Red sunset",
		});
	});

	it("leaves out a title made from the file name unless it was edited", async () => {
		const generated: ImageItem = { ...image, isTitleGenerated: true };
		const { onSave } = renderDialog(generated);

		await userEvent.fill(
			screen.getByRole("textbox", { name: "Description" }),
			"A pink sky",
		);
		await userEvent.click(screen.getByRole("button", { name: "Save" }));

		expect(onSave).toHaveBeenCalledExactlyOnceWith({
			description: "A pink sky",
			src: image.src,
			targetFileName: "sunset.jpg",
		});
	});

	it("closes without saving when nothing changed", async () => {
		const { onClose, onSave } = renderDialog();

		await userEvent.click(screen.getByRole("button", { name: "Save" }));

		expect(onSave).not.toHaveBeenCalled();
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("keeps what was typed while the image was being identified", async () => {
		const identified = Promise.withResolvers<Response>();
		vi.spyOn(globalThis, "fetch").mockReturnValue(identified.promise);
		renderDialog();
		const title = screen.getByRole("textbox", { name: /^Title/u });

		await userEvent.click(screen.getByRole("button", { name: "Identify" }));
		await userEvent.fill(title, "My title");
		identified.resolve(
			Response.json({
				description: "A sunset over water",
				ok: true,
				result: "",
				status: "returned",
				title: "Sunset at sea",
			}),
		);

		await waitFor(() => {
			expect(screen.getByRole("textbox", { name: "Description" })).toHaveValue(
				"A sunset over water",
			);
		});
		expect(title).toHaveValue("My title");
	});

	it("keeps the edits when the image is deleted, in case that fails", async () => {
		const { onDelete } = renderDialog();
		const title = screen.getByRole("textbox", { name: /^Title/u });

		await userEvent.fill(title, "Red sunset");
		await userEvent.click(
			screen.getByRole("checkbox", { name: "Confirm delete?" }),
		);
		await userEvent.click(screen.getByRole("button", { name: "Delete" }));

		expect(onDelete).toHaveBeenCalledExactlyOnceWith(image);
		expect(title).toHaveValue("Red sunset");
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
