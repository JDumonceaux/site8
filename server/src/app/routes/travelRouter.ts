import express from "express";

import { addItem } from "../../feature/travel/addItem.js";
import { copyItem } from "../../feature/travel/copyItem.js";
import { deleteItem } from "../../feature/travel/deleteItem.js";
import { getItems } from "../../feature/travel/getItems.js";
import { getMenu } from "../../feature/travel/getMenu.js";
import { updateItem } from "../../feature/travel/updateItem.js";
import { asyncHandler } from "../../utils/routerUtils.js";

export const routeConfig = { mutations: true, path: "/api/travel" } as const;

export const travelRouter = express.Router();

// GET /api/travel - Get all travel places
travelRouter.get("/", asyncHandler(getItems));

// GET /api/travel/menu - Get hierarchical menu (Country > City > Name)
travelRouter.get("/menu", asyncHandler(getMenu));

// POST /api/travel - Create a place
travelRouter.post("/", asyncHandler(addItem));

// POST /api/travel/:id/copy - Copy a place, with its images and urls and any edited fields
travelRouter.post("/:id/copy", asyncHandler(copyItem));

// PUT /api/travel/:id - Update the edited fields of a place
travelRouter.put("/:id", asyncHandler(updateItem));

// DELETE /api/travel/:id - Delete a place
travelRouter.delete("/:id", asyncHandler(deleteItem));
