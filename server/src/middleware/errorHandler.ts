import type { NextFunction, Request, Response } from "express";

import { env } from "../utils/env.js";
import { Logger } from "../utils/logger.js";

type HttpError = Error & { readonly status?: unknown };

/**
 * Express and its body parsers set a 4xx status on errors the request caused,
 * such as malformed JSON. Everything else is a server error.
 */
const getErrorStatus = ({ status }: HttpError): number =>
	typeof status === "number" && status >= 400 && status < 500 ? status : 500;

export const errorHandler = (
	err: HttpError,
	_req: Request,
	res: Response,
	next: NextFunction,
): void => {
	Logger.error("Unhandled error", { error: err.message, stack: err.stack });
	if (res.headersSent) {
		next(err);
		return;
	}

	const status = getErrorStatus(err);
	// Sanitize server error messages in production
	const isDevelopment = env.NODE_ENV === "development";
	const errorMessage =
		isDevelopment || status < 500 ? err.message : "Internal Server Error";

	res.status(status).json({
		error: errorMessage,
		...(isDevelopment && { stack: err.stack }),
	});
};
