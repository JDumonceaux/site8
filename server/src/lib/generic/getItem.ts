import type { Page } from "@site8/shared";
import type { Request, Response } from "express";

import { getGenericService } from "../../utils/ServiceFactory.js";
import { internalError, notFound, ok } from "../http/ResponseHelper.js";

/**
 * Handler for retrieving a page item by name and optional parent
 * Route: GET /generic/:parent?/:name (requireName has checked the name)
 */
export const getItemByName = async (
	req: Request,
	res: Response<Page | { error: string }>,
): Promise<void> => {
	const { name = "", parent = "generic" } = req.params as {
		name?: string;
		parent?: string;
	};

	try {
		const page = await getGenericService().getItem(parent, name);

		if (page) {
			ok(res, page, "Generic:getItemByName");
		} else {
			notFound(res, `Page not found: ${name}`);
		}
	} catch (error) {
		internalError(res, "Generic:getItemByName", error, {
			error: "Failed to load the page",
		});
	}
};
