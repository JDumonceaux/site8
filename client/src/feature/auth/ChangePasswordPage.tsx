import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Message from "@common/messages/Message";
import Meta from "@common/meta/Meta";
import useAuth from "@feature/auth/useAuth";
import { requiredString } from "@lib/validation/schemas";
import { password } from "@types";
import { type JSX, useActionState } from "react";
import styled from "styled-components";
import * as v from "valibot";
import AuthContainer from "./AuthContainer";
import { createFormAction } from "./authFormHelpers";
import { StyledForm } from "./authFormStyles";

const schema = v.pipe(
	v.object({
		confirmPassword: v.string(),
		newPassword: password,
		// Only the new password has to meet the current rules.
		password: requiredString("Current password is required"),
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

const ChangePasswordPage = (): JSX.Element => {
	type FormValues = v.InferOutput<typeof schema>;

	const title = "Change password";
	const { authUpdatePassword } = useAuth();

	const changePasswordAction = createFormAction(
		schema,
		async (data: FormValues) => {
			await authUpdatePassword(data.password, data.newPassword);
		},
		"Password changed",
	);

	const [state, formAction] = useActionState(changePasswordAction, {});

	return (
		<>
			<Meta title={title} />
			<AuthContainer
				leftImage={<img alt="" src="/images/face.png" />}
				title={title}
			>
				<StyledForm action={formAction} noValidate={true}>
					<Message text={state.message} />
					<Input.Password
						{...(state.errors?.password && {
							errors: [{ message: state.errors.password }],
						})}
						autoComplete="current-password"
						id="password"
						label="Current password"
						name="password"
						placeholder="Current password"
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
					<SubmitButton id="submit">Change password</SubmitButton>
				</StyledForm>
				<StyledBottomMsg>
					<StyledLink to="/">Cancel</StyledLink>
				</StyledBottomMsg>
			</AuthContainer>
		</>
	);
};

export default ChangePasswordPage;

const StyledBottomMsg = styled.div`
  padding: 16px 0 0;
  text-align: center;
`;
