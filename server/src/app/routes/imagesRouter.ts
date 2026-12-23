import express, {
	type NextFunction,
	type Request,
	type Response,
} from "express";

import { getAllItems } from "../../feature/images/getAllItems.js";
import { getFolders } from "../../feature/images/getFolders.js";
import { getMatchedItems } from "../../feature/images/getMatchedItems.js";
import { moveItems } from "../../feature/images/moveItems.js";
import { getCurrentYear } from "../../utils/constants.js";
import { asyncHandler } from "../../utils/routerUtils.js";

export const routeConfig = { mutations: true, path: "/api/images" } as const;

export const imagesRouter = express.Router();

imagesRouter.get("/", asyncHandler(getAllItems));
imagesRouter.get("/folders", asyncHandler(getFolders));
imagesRouter.get("/matched", asyncHandler(getMatchedItems));
// Only the current year's folder list is served; other years fall through to 404.
const requireCurrentYear = (
	req: Request<{ year: string }>,
	_res: Response,
	next: NextFunction,
): void => {
	next(req.params.year === String(getCurrentYear()) ? undefined : "route");
};

imagesRouter.get(
	"/:year/folders",
	requireCurrentYear,
	asyncHandler(getFolders),
);
imagesRouter.post("/move", asyncHandler(moveItems));
