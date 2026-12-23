import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Message from "@common/messages/Message";
import Meta from "@common/meta/Meta";
import useAuth from "@feature/auth/useAuth";
import { emailAddress } from "@types";
import { type JSX, useActionState } from "react";
import * as v from "valibot";
import AuthContainer from "./AuthContainer";
import { InstDiv, StyledBottomMsg, StyledForm } from "./authFormStyles";
import { createFormAction } from "./authFormHelpers";

const schema = v.object({
	emailAddress,
});

const ForgotPasswordPage = (): JSX.Element => {
	type FormValues = v.InferOutput<typeof schema>;

	const title = "Forgot Password";

	const { authResetPassword } = useAuth();

	const resetPasswordAction = createFormAction(
		schema,
		async (data: FormValues) => {
			await authResetPassword(data.emailAddress);
		},
		"Password reset email sent",
	);

	const [state, formAction] = useActionState(resetPasswordAction, {});

	return (
		<>
			<Meta title={title} />
			<AuthContainer
				leftImage={<img alt="" src="/images/face.png" />}
				title="Forgot password"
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
						inputMode="email"
						label="Email address"
						name="emailAddress"
						placeholder="name@example.com"
						spellCheck="false"
					/>
					<InstDiv>We will email you a code to reset your password.</InstDiv>
					<SubmitButton id="login" loadingText="Processing">
						Send reset code
					</SubmitButton>
				</StyledForm>
				<StyledBottomMsg>
					<StyledLink to="/signin">Sign in</StyledLink>
					<StyledLink to="/signup">Sign up</StyledLink>
				</StyledBottomMsg>
			</AuthContainer>
		</>
	);
};

export default ForgotPasswordPage;
