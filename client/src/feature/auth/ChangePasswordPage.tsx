import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Meta from "@common/meta/Meta";
import useAuth from "@feature/auth/useAuth";
import * as Form from "@radix-ui/react-form";
import type { ChangePassword, FormState } from "@types";
import { type JSX, useActionState } from "react";
import styled from "styled-components";
import AuthContainer from "./AuthContainer";

const ChangePasswordPage = (): JSX.Element => {
	const title = "Change password";
	const { authUpdatePassword, error } = useAuth();

	const postItem = async (
		_prevState: unknown,
		formData: FormData,
	): Promise<FormState<ChangePassword>> => {
		const temp = Object.fromEntries(formData.entries());
		const data: ChangePassword = { ...temp } as ChangePassword;

		try {
			await authUpdatePassword(data.password, data.newPassword);
			return {
				fieldData: data,
			};
		} catch (error_) {
			return {
				fieldData: {},
				message: `Error saving data: ${(error_ as Error).message}`,
			} as FormState<ChangePassword>;
		}
	};

	const [, formAction] = useActionState(postItem, {
		fieldData: { confirmPassword: "", newPassword: "", password: "" },
	} as FormState<ChangePassword>);

	return (
		<>
			<Meta title={title} />
			<AuthContainer
				error={error}
				leftImage={<img alt="" src="/images/face.png" />}
				title={title}
			>
				<Form.Root action={formAction}>
					<Input.Password
						defaultValue=""
						id="password"
						label="Current password"
						name="password"
						placeholder="Current password"
					/>
					<Input.Password
						defaultValue=""
						id="newPassword"
						label="New password"
						name="newPassword"
						placeholder="New password"
					/>
					<Input.Password
						defaultValue=""
						id="confirmPassword"
						label="Confirm new password"
						name="confirmPassword"
						placeholder="Confirm password"
					/>
					<SubmitButton id="submit">Change password</SubmitButton>
				</Form.Root>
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
