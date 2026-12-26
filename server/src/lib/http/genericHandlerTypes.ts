import type { Request } from "express";

export type GetHandlerConfig<T> = {
	errorResponse: T;
	getData: () => Promise<T>;
	getItemCount?: (data: T) => number;
	handlerName: string;
};

export type GetHandlerWithParamsConfig<T> = Omit<
	GetHandlerConfig<T>,
	"getData"
> & {
	getData: (req: Request) => Promise<T>;
	validateParams?: (req: Request) => {
		errorMessage?: string;
		isValid: boolean;
	};
};
