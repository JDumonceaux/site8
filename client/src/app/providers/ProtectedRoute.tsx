import useAuth from "@feature/auth/useAuth";
import { env } from "@lib/env";
import { type JSX, useEffect, useEffectEvent, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

/**
 * Protects routes by redirecting unauthenticated users to the sign-in page.
 * Each useAuth call has its own state, so this looks up the session that
 * signing in stored before deciding.
 */
const ProtectedRoute = (): JSX.Element => {
	const { authFetchAuthSession, authorized } = useAuth();
	const [isChecking, setIsChecking] = useState(env.USE_AUTH);

	const checkSession = useEffectEvent(() => {
		void (async () => {
			try {
				await authFetchAuthSession();
			} catch {
				// Without a session the user is sent to sign in.
			}
			setIsChecking(false);
		})();
	});
	useEffect(() => {
		if (env.USE_AUTH) checkSession();
	}, []);

	if (authorized || !env.USE_AUTH) return <Outlet />;

	return isChecking ? (
		<output aria-live="polite">Checking sign-in…</output>
	) : (
		<Navigate replace={true} to="/signin" />
	);
};

ProtectedRoute.displayName = "ProtectedRoute";
export default ProtectedRoute;
