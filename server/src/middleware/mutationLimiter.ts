import { rateLimit } from "express-rate-limit";

import { SERVER_CONFIG } from "../utils/constants.js";

// Stricter rate limiter for mutation endpoints (POST, PUT, PATCH, DELETE)
export const mutationLimiter = rateLimit({
	legacyHeaders: false,
	limit: SERVER_CONFIG.MUTATION_RATE_LIMIT,
	message: {
		error: "Too many changes in a short time. Try again in a few minutes.",
	},
	// Routers with mutations also serve reads; only count the writes.
	skip: (req) => ["GET", "HEAD", "OPTIONS"].includes(req.method),
	standardHeaders: "draft-7",
	statusCode: 429,
	windowMs: SERVER_CONFIG.RATE_LIMIT_WINDOW_MS,
});
