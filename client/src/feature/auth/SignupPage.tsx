import Button from "@common/button/Button";
import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Meta from "@common/meta/Meta";
import { type SocialProvider, SocialProviders } from "@feature/auth/types";
import useAuth from "@feature/auth/useAuth";
import { logError } from "@lib/utils/errorHandler";
import { toFieldErrors } from "@lib/validation/toFieldErrors";
import { emailAddress, password } from "@types";
import { type JSX, useActionState, useCallback, useState } from "react";
import styled from "styled-components";
import * as v from "valibot";
import AuthContainer from "./AuthContainer";
import { createFormAction } from "./authFormHelpers";
import { InstDiv, StyledForm } from "./authFormStyles";
import FormMessage from "./FormMessage";

const schema = v.object({
	emailAddress,
	password,
});

const SignupPage = (): JSX.Element => {
	type FormValues = v.InferOutput<typeof schema>;

	const title = "Sign-Up";

	const { authSignInWithRedirect, authSignUp } = useAuth();

	const signUpAction = createFormAction(schema, async (data: FormValues) => {
		await authSignUp(data.emailAddress, data.password);
	});

	const [state, formAction] = useActionState(signUpAction, {});

	const [socialError, setSocialError] = useState("");

	const handleClick = useCallback(
		(provider: SocialProvider) => {
			setSocialError("");
			void (async () => {
				try {
					await authSignInWithRedirect(provider);
				} catch (error_) {
					logError(error_, {
						componentName: "SignupPage",
						operation: "socialSignIn",
						provider,
					});
					setSocialError(
						error_ instanceof Error ? error_.message : "Sign-up failed",
					);
				}
			})();
		},
		[authSignInWithRedirect],
	);

	const handleAmazonClick = useCallback(() => {
		handleClick(SocialProviders.AMAZON);
	}, [handleClick]);

	const handleFacebookClick = useCallback(() => {
		handleClick(SocialProviders.FACEBOOK);
	}, [handleClick]);

	const handleGoogleClick = useCallback(() => {
		handleClick(SocialProviders.GOOGLE);
	}, [handleClick]);

	return (
		<>
			<Meta title={title} />
			<AuthContainer
				leftImage={<img alt="" src="/images/face.png" />}
				title="Sign up"
			>
				<FormMessage isError={true} text={socialError} />
				<Button onClick={handleAmazonClick} variant="outlined">
					Sign up with Amazon
				</Button>
				<Button onClick={handleFacebookClick} variant="outlined">
					Sign up with Facebook
				</Button>
				<Button onClick={handleGoogleClick} variant="outlined">
					Sign up with Google
				</Button>
				<StyledForm action={formAction} noValidate={true}>
					<FormMessage isError={state.isError} text={state.message} />
					<Input.Email
						autoComplete="email"
						errors={toFieldErrors(state.errors?.emailAddress)}
						id="emailAddress"
						label="Email address"
						name="emailAddress"
						placeholder="name@example.com"
						required={true}
						spellCheck="false"
					/>
					<Input.Password
						autoComplete="new-password"
						errors={toFieldErrors(state.errors?.password)}
						id="password"
						label="Password"
						name="password"
					/>
					<InstDiv>
						You will be sent a validation code via email to confirm your
						account.
					</InstDiv>
					<SubmitButton id="signup">Sign up</SubmitButton>
				</StyledForm>
				<TermsDiv>
					By selecting &quot;Sign up&quot; you are agreeing to the{" "}
					<StyledLink to="/terms-of-use">Terms of Use</StyledLink>,{" "}
					<StyledLink to="/privacy-policy">Privacy Policy</StyledLink>, and{" "}
					<StyledLink to="/cookies">Cookie Use Policy</StyledLink> of this site.
				</TermsDiv>
				<StyledBottomMsgCenter>
					Already have an account?
					<StyledLink to="/signin">Sign in</StyledLink>
				</StyledBottomMsgCenter>
			</AuthContainer>
		</>
	);
};

SignupPage.displayName = "SignupPage";
export default SignupPage;

const StyledBottomMsgCenter = styled.div`
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 16px 0 0;
`;

const TermsDiv = styled.div`
  padding: 16px 0;
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-small-size);
  line-height: var(--md-sys-typescale-body-small-line-height);
`;
