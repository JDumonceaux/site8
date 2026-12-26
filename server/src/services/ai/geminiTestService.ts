import { GoogleGenAI } from "@google/genai";
import * as v from "valibot";

import { env } from "../../utils/env.js";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

type GeminiImageResult = {
	readonly description: string;
	readonly title: string;
};

const GeminiImageResultSchema = v.object({
	description: v.pipe(v.string(), v.nonEmpty()),
	title: v.pipe(v.string(), v.nonEmpty()),
});

const stripMarkdownCodeFences = (text: string): string => {
	const match = /^```(?:json)?[\t ]*\n(?<content>.*?)\n```[\t ]*$/su.exec(text);
	return match?.groups?.content?.trim() ?? text;
};

const parseGeminiImageResult = (responseText: string): GeminiImageResult => {
	const normalizedText = stripMarkdownCodeFences(responseText.trim());

	try {
		const result = v.safeParse(
			GeminiImageResultSchema,
			JSON.parse(normalizedText) as unknown,
		);
		if (result.success) {
			return {
				description: result.output.description.trim(),
				title: result.output.title.trim(),
			};
		}
	} catch {
		// no-op
	}

	const titleMatch = /^title[\t ]*:[\t ]*(?<value>\S.*)$/imu.exec(
		normalizedText,
	);
	const descriptionMatch = /^description[\t ]*:[\t ]*(?<value>\S.*)$/imu.exec(
		normalizedText,
	);

	return {
		description: descriptionMatch?.groups?.value?.trim() ?? normalizedText,
		title: titleMatch?.groups?.value?.trim() ?? "Untitled",
	};
};

export const testGemini = async (): Promise<string> => {
	const response = await ai.models.generateContent({
		contents: "Explain how AI works in a few words",
		model: env.GEMINI_MODEL,
	});
	// response.text may not exist; fall back to stringifying the response
	return typeof response.text === "string"
		? response.text
		: JSON.stringify(response);
};

export const testGeminiImage = async (
	imageBase64: string,
	mimeType: string,
): Promise<GeminiImageResult> => {
	const response = await ai.models.generateContent({
		contents: [
			{
				parts: [
					{
						text: 'Analyze this image and return ONLY valid JSON with exactly two fields: {"title":"...","description":"..."}. Keep title concise and description to 1-2 sentences.',
					},
					{
						inlineData: {
							data: imageBase64,
							mimeType,
						},
					},
				],
				role: "user",
			},
		],
		model: env.GEMINI_MODEL,
	});

	if (typeof response.text !== "string" || response.text.trim().length === 0) {
		throw new Error("Gemini returned an empty response for image analysis");
	}

	return parseGeminiImageResult(response.text);
};

export const identifyGeminiImage = async (
	imageBase64: string,
	mimeType: string,
	abortSignal: AbortSignal,
): Promise<GeminiImageResult & { rawText: string }> => {
	const response = await ai.models.generateContent({
		config: { abortSignal },
		contents: [
			{
				parts: [
					{
						text: 'Identify this image and return ONLY valid JSON with exactly two fields: {"title":"...","description":"..."}. Keep title concise and description to 1-3 sentences.',
					},
					{
						inlineData: {
							data: imageBase64,
							mimeType,
						},
					},
				],
				role: "user",
			},
		],
		model: env.GEMINI_MODEL,
	});

	if (typeof response.text !== "string" || response.text.trim().length === 0) {
		throw new Error(
			"Gemini returned an empty response for image identification",
		);
	}

	return { ...parseGeminiImageResult(response.text), rawText: response.text };
};
