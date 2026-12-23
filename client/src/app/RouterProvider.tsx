import { lazy, useMemo } from "react";
import {
	createBrowserRouter,
	createRoutesFromElements,
	Route,
	RouterProvider,
} from "react-router-dom";

import { authRoutes } from "./routes/AuthRoutes";
import { protectedContentRoutes } from "./routes/ProtectedContentRoutes";
import { publicRoutes } from "./routes/PublicRoutes";

// ---------------------
// Error Pages
// ---------------------
const NotFound = lazy(async () => import("../feature/site/NotFoundPage"));
const ErrorPage = lazy(async () => import("../feature/site/ErrorPage"));

/**
 * Creates router configuration with proper route protection and organization
 */
const createAppRouter = () => {
	return createBrowserRouter(
		createRoutesFromElements(
			<Route errorElement={<ErrorPage />} path="/">
				{/* ===== PUBLIC ROUTES (No Authentication Required) ===== */}
				{publicRoutes}
				{/* ===== AUTHENTICATION ROUTES (For Unauthenticated Users) ===== */}
				{authRoutes}
				{/* ===== PROTECTED ROUTES (Authentication Required) ===== */}
				{protectedContentRoutes}
				{/* ===== FALLBACK ROUTES ===== */}
				<Route element={<NotFound />} path="*" />
			</Route>,
		),
	);
};

/**
 * App Router component with proper QueryClient management
 */
const AppRouter = () => {
	const router = useMemo(() => createAppRouter(), []);

	return <RouterProvider router={router} />;
};

AppRouter.displayName = "AppRouter";
export default AppRouter;
