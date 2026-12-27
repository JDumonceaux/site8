import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Meta from "@common/meta/Meta";
import useAuth from "@feature/auth/useAuth";
import { requiredString } from "@lib/validation/schemas";
import { toFieldErrors } from "@lib/validation/toFieldErrors";
import { emailAddress, password } from "@types";
import { type JSX, useActionState } from "react";
import { useLocation } from "react-router-dom";
import * as v from "valibot";
import AuthContainer from "./AuthContainer";
import { createFormAction } from "./authFormHelpers";
import { InstDiv, StyledBottomMsg, StyledForm } from "./authFormStyles";
import FormMessage from "./FormMessage";

const schema = v.pipe(
	v.object({
		code: requiredString("Reset code is required"),
		confirmPassword: v.string(),
		emailAddress,
		newPassword: password,
	}),
	v.forward(
		v.partialCheck(
			[["confirmPassword"], ["newPassword"]],
			(input) => input.confirmPassword === input.newPassword,
			"Passwords do not match",
		),
		["confirmPassword"],
	),
);

const locationStateSchema = v.object({ emailAddress: v.string() });

const ResetPasswordPage = (): JSX.Element => {
	type FormValues = v.InferOutput<typeof schema>;

	const title = "Reset password";
	const { authConfirmResetPassword } = useAuth();
	const location = useLocation();
	// Set when the forgot password page sent the code; blank on a direct visit.
	const locationState = v.safeParse(locationStateSchema, location.state);
	const sentTo = locationState.success ? locationState.output.emailAddress : "";

	const resetPasswordAction = createFormAction(
		schema,
		async (data: FormValues) => {
			await authConfirmResetPassword(
				data.emailAddress,
				data.code.trim(),
				data.newPassword,
			);
		},
		"Password reset",
	);

	const [state, formAction] = useActionState(resetPasswordAction, {});

	return (
		<>
			<Meta title={title} />
			<AuthContainer
				leftImage={<img alt="" src="/images/face.png" />}
				title={title}
			>
				<StyledForm action={formAction} noValidate={true}>
					<FormMessage isError={state.isError} text={state.message} />
					<InstDiv>Enter the code we emailed you and a new password.</InstDiv>
					<Input.Email
						autoComplete="email"
						defaultValue={sentTo}
						errors={toFieldErrors(state.errors?.emailAddress)}
						id="emailAddress"
						inputMode="email"
						label="Email address"
						name="emailAddress"
						placeholder="name@example.com"
						required={true}
						spellCheck="false"
					/>
					<Input.Text
						autoComplete="one-time-code"
						errors={toFieldErrors(state.errors?.code)}
						id="code"
						inputMode="numeric"
						label="Reset code"
						name="code"
						placeholder="Reset code"
						spellCheck="false"
					/>
					<Input.Password
						autoComplete="new-password"
						errors={toFieldErrors(state.errors?.newPassword)}
						id="newPassword"
						label="New password"
						name="newPassword"
						placeholder="New password"
					/>
					<Input.Password
						autoComplete="new-password"
						errors={toFieldErrors(state.errors?.confirmPassword)}
						id="confirmPassword"
						label="Confirm new password"
						name="confirmPassword"
						placeholder="Confirm password"
					/>
					<SubmitButton id="submit">Reset password</SubmitButton>
				</StyledForm>
				<StyledBottomMsg>
					<StyledLink to="/signin">Sign in</StyledLink>
					<StyledLink to="/password/forgot">Send a new code</StyledLink>
				</StyledBottomMsg>
			</AuthContainer>
		</>
	);
};

export default ResetPasswordPage;
