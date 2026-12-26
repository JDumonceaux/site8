import type { Request, Response } from "express";
import { Logger } from "../../utils/logger.js";
import type {
	GetHandlerConfig,
	GetHandlerWithParamsConfig,
} from "./genericHandlerTypes.js";

import { badRequest, internalError, ok } from "./ResponseHelper.js";

export const createGetHandler = <T>(config: GetHandlerConfig<T>) => {
	const { errorResponse, getData, getItemCount, handlerName } = config;

	return async (_req: Request, res: Response<T>): Promise<void> => {
		try {
			Logger.info(`${handlerName}: Retrieving data`);

			const data = await getData();

			ok(res, data, handlerName, getItemCount?.(data));
		} catch (error) {
			internalError(res, handlerName, error, errorResponse);
		}
	};
};

export const createGetHandlerWithParams = <T>(
	config: GetHandlerWithParamsConfig<T>,
) => {
	const { errorResponse, getData, getItemCount, handlerName, validateParams } =
		config;

	return async (req: Request, res: Response<T>): Promise<void> => {
		try {
			if (validateParams) {
				const validation = validateParams(req);
				if (!validation.isValid) {
					badRequest(
						res as Response<{ error: string }>,
						validation.errorMessage ?? "Invalid parameters",
						handlerName,
					);
					return;
				}
			}

			Logger.info(`${handlerName}: Retrieving data`);

			const data = await getData(req);

			ok(res, data, handlerName, getItemCount?.(data));
		} catch (error) {
			internalError(res, handlerName, error, errorResponse);
		}
	};
};
