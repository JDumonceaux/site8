import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Message from "@common/messages/Message";
import Meta from "@common/meta/Meta";
import useAuth from "@feature/auth/useAuth";
import { requiredString } from "@lib/validation/schemas";
import { emailAddress, password } from "@types";
import { type JSX, useActionState } from "react";
import { useLocation } from "react-router-dom";
import * as v from "valibot";
import AuthContainer from "./AuthContainer";
import { createFormAction } from "./authFormHelpers";
import { InstDiv, StyledBottomMsg, StyledForm } from "./authFormStyles";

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
					<Message text={state.message} />
					<InstDiv>Enter the code we emailed you and a new password.</InstDiv>
					<Input.Email
						required={true}
						{...(state.errors?.emailAddress && {
							errors: [{ message: state.errors.emailAddress }],
						})}
						autoComplete="email"
						defaultValue={sentTo}
						id="emailAddress"
						inputMode="email"
						label="Email address"
						name="emailAddress"
						placeholder="name@example.com"
						spellCheck="false"
					/>
					<Input.Text
						{...(state.errors?.code && {
							errors: [{ message: state.errors.code }],
						})}
						autoComplete="one-time-code"
						id="code"
						inputMode="numeric"
						label="Reset code"
						name="code"
						placeholder="Reset code"
						spellCheck="false"
					/>
					<Input.Password
						{...(state.errors?.newPassword && {
							errors: [{ message: state.errors.newPassword }],
						})}
						autoComplete="new-password"
						id="newPassword"
						label="New password"
						name="newPassword"
						placeholder="New password"
					/>
					<Input.Password
						{...(state.errors?.confirmPassword && {
							errors: [{ message: state.errors.confirmPassword }],
						})}
						autoComplete="new-password"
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
