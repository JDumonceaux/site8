import {
	type ImageFiles,
	MATCHED_FILTERS,
	type MatchedFilter,
} from "@site8/shared";

import { createGetHandlerWithParams } from "../../lib/http/genericHandlers.js";
import { getImagesApiService } from "../../utils/ServiceFactory.js";

const isMatchedFilter = (value: unknown): value is MatchedFilter =>
	MATCHED_FILTERS.includes(value as MatchedFilter);

const errorResponse: ImageFiles = {
	items: undefined,
	metadata: { title: "Images" },
};

export const getAllItems = createGetHandlerWithParams<ImageFiles>({
	errorResponse,
	getData: async (req) => {
		const { folder, matched } = req.query;
		const folderParam =
			typeof folder === "string" && folder ? folder : undefined;
		const matchedParam = isMatchedFilter(matched) ? matched : "all";
		return getImagesApiService().getAllItems(folderParam, matchedParam);
	},
	getItemCount: (data) => data.items?.length ?? 0,
	handlerName: "Images:getAllItems",
	validateParams: ({ query: { matched } }) => ({
		errorMessage: `matched must be one of: ${MATCHED_FILTERS.join(", ")}`,
		isValid: matched === undefined || isMatchedFilter(matched),
	}),
});
