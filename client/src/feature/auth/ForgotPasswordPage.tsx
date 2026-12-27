import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Meta from "@common/meta/Meta";
import useAuth from "@feature/auth/useAuth";
import { toFieldErrors } from "@lib/validation/toFieldErrors";
import { emailAddress } from "@types";
import { type JSX, useActionState } from "react";
import * as v from "valibot";
import AuthContainer from "./AuthContainer";
import { createFormAction } from "./authFormHelpers";
import { InstDiv, StyledBottomMsg, StyledForm } from "./authFormStyles";
import FormMessage from "./FormMessage";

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
