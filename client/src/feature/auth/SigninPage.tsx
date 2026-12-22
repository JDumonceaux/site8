import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Message from "@common/messages/Message";
import Meta from "@common/meta/Meta";
import useAuth from "@feature/auth/useAuth";
import { type SignIn, SignInSchema } from "@types";
import { type JSX, useActionState } from "react";
import AuthContainer from "./AuthContainer";
import { StyledBottomMsg, StyledForm } from "./AuthFormStyles";
import { createFormAction } from "./authFormHelpers";

type FormValues = SignIn;

const SigninPage = (): JSX.Element => {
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
					<Message text={state.message} />
					<Input.Email
						required={true}
						{...(state.errors?.emailAddress && {
							errors: [{ message: state.errors.emailAddress }],
						})}
						autoComplete="email"
						id="emailAddress"
						name="emailAddress"
						inputMode="email"
						label="Email address"
						placeholder="name@example.com"
						spellCheck="false"
					/>
					<Input.Password
						{...(state.errors?.password && {
							errors: [{ message: state.errors.password }],
						})}
						autoComplete="current-password"
						id="password"
						name="password"
						label="Password"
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
