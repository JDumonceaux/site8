import type { Request } from "express";

export type GetHandlerConfig<T> = {
	errorResponse: T;
	getData: () => Promise<T>;
	getItemCount?: (data: T) => number;
	handlerName: string;
	return204OnEmpty?: boolean;
};

export type GetHandlerWithParamsConfig<T> = {
	errorResponse: T;
	getData: (req: Request) => Promise<T>;
	getItemCount?: (data: T) => number;
	handlerName: string;
	return204OnEmpty?: boolean;
	validateParams?: (req: Request) => {
		errorMessage?: string;
		isValid: boolean;
	};
};
