import useAuth from "@feature/auth/useAuth";
import { env } from "@lib/env";
import type { JSX } from "react";
import { Navigate, Outlet } from "react-router-dom";

/**
 * Protects routes by redirecting unauthenticated users to the sign-in page.
 */
const ProtectedRoute = (): JSX.Element => {
	const { authorized } = useAuth();

	if (env.USE_AUTH && !authorized) {
		return <Navigate replace={true} to="/signin" />;
	}

	return <Outlet />;
};

ProtectedRoute.displayName = "ProtectedRoute";
export default ProtectedRoute;
