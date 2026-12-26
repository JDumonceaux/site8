import compression from "compression";
import cors from "cors";
import express, { type Request, type Response } from "express";

import { registerRoutes } from "./lib/RouterRegistry.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { mutationLimiter } from "./middleware/mutationLimiter.js";
import { SERVER_CONFIG } from "./utils/constants.js";
import { env } from "./utils/env.js";
import { Logger } from "./utils/logger.js";

// Until the server is listening, any way it stops is a failed start. The logger
// catches uncaught errors, so without this the process would report success.
process.exitCode = 1;

if (!/^AIza[\w-]{20,}$/u.test(env.GEMINI_API_KEY.trim())) {
	throw new Error(
		"Startup failed: GEMINI_API_KEY appears malformed. Check server/.env.dev.",
	);
}

const app = express();

app.set("x-powered-by", false);
app.set("etag", false);

// CORS configuration - restrict origins based on environment
const allowedOrigins =
	env.NODE_ENV === "production"
		? [env.BASE_URL] // Add production domains as needed
		: [
				"http://localhost:3000",
				"http://localhost:5173",
				"http://localhost:3005",
			];

app.use(
	cors({
		credentials: true,
		maxAge: 86_400, // 24 hours
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
		origin: (origin, callback) => {
			// Allow requests with no origin (mobile apps, curl, etc.)
			if (!origin) {
				callback(null, true);
				return;
			}
			if (allowedOrigins.includes(origin)) {
				callback(null, true);
			} else {
				Logger.warn(`CORS blocked origin: ${origin}`);
				callback(
					Object.assign(new Error("Not allowed by CORS"), { status: 403 }),
				);
			}
		},
	}),
);

// After CORS, so the browser can read the answer to a malformed body.
app.use(express.json({ limit: SERVER_CONFIG.JSON_SIZE_LIMIT }));
app.use(
	express.urlencoded({
		extended: true,
		limit: SERVER_CONFIG.JSON_SIZE_LIMIT,
	}),
);

app.use(compression());

// Additional security headers
app.use((_req, res, next) => {
	res.setHeader(
		"Strict-Transport-Security",
		`max-age=${SERVER_CONFIG.HSTS_MAX_AGE}; includeSubDomains`,
	);
	res.setHeader("X-Content-Type-Options", "nosniff");
	res.setHeader("X-Frame-Options", "DENY");
	res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
	res.setHeader(
		"Permissions-Policy",
		"geolocation=(), microphone=(), camera=()",
	);
	next();
});

app.use((req, res, next) => {
	// AI routes can take 30+ seconds — skip the short request timeout
	if (req.path.startsWith("/api/gemini")) {
		next();
		return;
	}
	res.setTimeout(SERVER_CONFIG.REQUEST_TIMEOUT_MS, () => {
		Logger.warn("Request timeout", { method: req.method, url: req.url });
		res.status(408).send("Request Timeout");
		req.socket.destroy();
	});
	next();
});

// Auto-discover and register all routes from app/routes/*Router.js
await registerRoutes(app, mutationLimiter);

app.use(errorHandler);

app.use((_req: Request, res: Response) => {
	res.status(404).json({ error: "API Not Found" });
});

// Express 5 also calls this on a listen error; the "error" handler below reports it.
const server = app.listen(env.PORT, env.HOST, (error?: Error) => {
	if (error) return;
	process.exitCode = 0;
	Logger.info(`Service is listening on ${env.HOST}:${env.PORT}`);
});

server.on("error", (error: Error) => {
	Logger.error("Server error:", error);
});
