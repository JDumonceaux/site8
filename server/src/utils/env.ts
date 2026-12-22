import * as v from "valibot";

const urlSchema = v.pipe(v.string(), v.url());

const portSchema = v.pipe(
	v.unknown(),
	v.transform(Number),
	v.number(),
	v.integer(),
	v.minValue(1),
);

const useAuthSchema = v.optional(v.string(), "false");

const envSchema = v.object({
	BASE_URL: v.optional(urlSchema, "http://localhost:3005"),
	GEMINI_API_KEY: v.pipe(v.string(), v.minLength(1)),
	GEMINI_MODEL: v.optional(v.string(), "gemini-2.0-flash"),
	NODE_ENV: v.optional(
		v.picklist(["development", "production", "test"]),
		"development",
	),
	PORT: v.optional(portSchema, 3005),
	USE_AUTH: v.pipe(
		useAuthSchema,
		v.transform((value) => value === "true"),
	),
});

type Env = v.InferOutput<typeof envSchema>;

const parseEnv = (): Env => {
	return v.parse(envSchema, {
		BASE_URL: process.env.BASE_URL,
		GEMINI_API_KEY: process.env.GEMINI_API_KEY,
		GEMINI_MODEL: process.env.GEMINI_MODEL,
		NODE_ENV: process.env.NODE_ENV,
		PORT: process.env.PORT,
		USE_AUTH: process.env.USE_AUTH,
	});
};

export const env: Env = parseEnv();
