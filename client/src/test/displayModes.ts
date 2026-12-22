import { cdp } from "vitest/browser";

/**
Emulates user display settings, such as forced colors, or printing.
Pass `{}` to reset them.
*/
export const emulateMedia = async (
	features: Readonly<Record<string, string>>,
	media: "" | "print" = "",
): Promise<void> => {
	const session = cdp() as unknown as {
		readonly send: (method: string, parameters: object) => Promise<unknown>;
	};
	await session.send("Emulation.setEmulatedMedia", {
		features: Object.entries(features).map(([name, value]) => ({
			name,
			value,
		})),
		media,
	});
};

const getLuminance = (color: string): number => {
	const context = document.createElement("canvas").getContext("2d");
	if (!context) throw new Error("Canvas is unavailable");
	context.fillStyle = color;
	context.fillRect(0, 0, 1, 1);
	const [red = 0, green = 0, blue = 0] = Array.from(
		context.getImageData(0, 0, 1, 1).data,
		(value) => {
			const channel = value / 255;
			return channel <= 0.04045
				? channel / 12.92
				: ((channel + 0.055) / 1.055) ** 2.4;
		},
	);
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/**
The WCAG contrast ratio of two CSS colors, from 1 to 21.
*/
export const getContrast = (first: string, second: string): number => {
	const [darker = 0, lighter = 0] = [
		getLuminance(first),
		getLuminance(second),
	].toSorted((a, b) => a - b);
	return (lighter + 0.05) / (darker + 0.05);
};
