import { inspect } from "node:util";
import winston from "winston";

/**
 * The details logged with a message, as text to put after it.
 */
const describeDetails = (info: winston.Logform.TransformableInfo): string => {
	const { exception, level, message, stack, timestamp, ...details } = info;

	// Winston puts the stack of an uncaught exception in the message, and adds
	// details of the whole process that would bury it.
	if (exception) {
		return "";
	}

	// Object.entries skips the symbol keys that Winston adds for itself.
	const entries = Object.entries(details);

	return [
		entries.length > 0 ? ` ${inspect(Object.fromEntries(entries))}` : "",
		typeof stack === "string" ? `\n${stack}` : "",
	].join("");
};

/**
One readable line per message, followed by its details and stack.
*/
export const developmentFormat = winston.format.combine(
	winston.format.timestamp({ format: "YYYY/MM/DD HH:mm:ss" }),
	winston.format.printf(
		(info) =>
			`[${String(info.timestamp)}] ${info.level}: ${String(info.message)}${describeDetails(info)}`,
	),
);

/**
JSON. An Error has no fields of its own in JSON, so its parts are named here.
*/
export const productionFormat = winston.format.json({
	replacer: (_key: string, value: unknown) =>
		value instanceof Error
			? { cause: value.cause, message: value.message, stack: value.stack }
			: value,
});
