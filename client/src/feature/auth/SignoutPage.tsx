import Button from "@common/button/Button";
import StyledLink from "@common/link/styled-link/StyledLink";
import Meta from "@common/meta/Meta";
import { Paragraph } from "@common/typography/Typography";
import useAuth from "@feature/auth/useAuth";
import {
	type JSX,
	type SyntheticEvent,
	useEffect,
	useEffectEvent,
} from "react";
import AuthContainer from "./AuthContainer";
import { StyledForm } from "./authFormStyles";

const SignOutpPage = (): JSX.Element => {
	const title = "Sign-Out";

	const { authFetchAuthSession, authorized, authSignOut, error, isLoading } =
		useAuth();

	const fetchAuthSessionEvent = useEffectEvent(() => {
		void (async () => {
			try {
				await authFetchAuthSession();
			} catch {
				// The error is in useAuth's `error`, which AuthContainer shows
			}
		})();
	});
	useEffect(() => {
		fetchAuthSessionEvent();
	}, []);

	const handleSubmit = (event: SyntheticEvent) => {
		event.preventDefault();

		void (async () => {
			try {
				await authSignOut();
			} catch {
				// The error is in useAuth's `error`, which AuthContainer shows
			}
		})();
	};

	return (
		<>
			<Meta title={title} />
			<AuthContainer
				error={error}
				leftImage={<img alt="" src="/images/face.png" />}
				title="Sign out"
			>
				{authorized ? (
					<StyledForm
						noValidate={true}
						// aria-errormessage={error ? 'error' : undefined}
						// aria-invalid={error ? 'true' : 'false'}
						// noValidate
						onSubmit={handleSubmit}
					>
						<Button id="login" type="submit">
							{isLoading ? "Signing out…" : "Sign out"}
						</Button>
					</StyledForm>
				) : (
					<Paragraph>
						You are signed out. <StyledLink to="/signin">Sign in</StyledLink>
					</Paragraph>
				)}
			</AuthContainer>
		</>
	);
};

SignOutpPage.displayName = "SignOutPage";
export default SignOutpPage;
