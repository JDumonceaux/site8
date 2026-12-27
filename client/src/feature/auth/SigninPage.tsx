import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Meta from "@common/meta/Meta";
import useAuth from "@feature/auth/useAuth";
import { toFieldErrors } from "@lib/validation/toFieldErrors";
import { type SignIn, SignInSchema } from "@types";
import { type JSX, useActionState } from "react";
import AuthContainer from "./AuthContainer";
import { createFormAction } from "./authFormHelpers";
import { StyledBottomMsg, StyledForm } from "./authFormStyles";
import FormMessage from "./FormMessage";

const SigninPage = (): JSX.Element => {
	type FormValues = SignIn;
	const title = "Sign-In";

	const { authSignIn } = useAuth();

	const signInAction = createFormAction(
		SignInSchema,
		async (data: FormValues) => {
			await authSignIn(data.emailAddress, data.password);
		},
	);

	const [state, formAction] = useActionState(signInAction, {});

	return (
		<>
			<Meta title={title} />
			<AuthContainer
				leftImage={<img alt="" src="/images/face.png" />}
				title="Sign in"
			>
				<StyledForm action={formAction} noValidate={true}>
					<FormMessage isError={state.isError} text={state.message} />
					<Input.Email
						autoComplete="email"
						errors={toFieldErrors(state.errors?.emailAddress)}
						id="emailAddress"
						inputMode="email"
						label="Email address"
						name="emailAddress"
						placeholder="name@example.com"
						required={true}
						spellCheck="false"
					/>
					<Input.Password
						autoComplete="current-password"
						errors={toFieldErrors(state.errors?.password)}
						id="password"
						label="Password"
						name="password"
					/>
					<SubmitButton id="login">Sign in</SubmitButton>
				</StyledForm>
				<StyledBottomMsg>
					<StyledLink to="/signup">Sign up</StyledLink>
					<StyledLink to="/password/forgot">Forgot password?</StyledLink>
				</StyledBottomMsg>
			</AuthContainer>
		</>
	);
};

SigninPage.displayName = "SigninPage";
export default SigninPage;
