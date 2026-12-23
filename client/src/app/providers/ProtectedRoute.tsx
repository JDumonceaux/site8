import useAuth from "@feature/auth/useAuth";
import { env } from "@lib/env";
import type { JSX } from "react";
import { Navigate, Outlet } from "react-router-dom";

/**
 * Protects routes by redirecting unauthenticated users to the sign-in page.
 */
const ProtectedRoute = (): JSX.Element => {
	const { authorized } = useAuth();

	return !authorized && env.USE_AUTH ? (
		<Navigate replace={true} to="/signin" />
	) : (
		<Outlet />
	);
};

ProtectedRoute.displayName = "ProtectedRoute";
export default ProtectedRoute;
