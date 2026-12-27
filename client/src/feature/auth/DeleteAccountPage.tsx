import SubmitButton from "@common/button/SubmitButton";
import Input from "@common/input/Input";
import StyledLink from "@common/link/styled-link/StyledLink";
import Meta from "@common/meta/Meta";
import { Paragraph } from "@common/typography/Typography";
import useAuth from "@feature/auth/useAuth";
import { toFieldErrors } from "@lib/validation/toFieldErrors";
import { deletionCode } from "@types";
import { type JSX, useActionState } from "react";
import * as v from "valibot";
import AuthContainer from "./AuthContainer";
import { createFormAction } from "./authFormHelpers";
import { StyledBottomMsg, StyledForm } from "./authFormStyles";
import FormMessage from "./FormMessage";

const schema = v.object({
	deleteCode: deletionCode,
});

const DeleteAccountPage = (): JSX.Element => {
	const title = "Delete account";
	const { authDeleteUser } = useAuth();

	const deleteAccountAction = createFormAction(
		schema,
		async () => {
			await authDeleteUser();
		},
		"Account deleted successfully",
	);

	const [state, formAction] = useActionState(deleteAccountAction, {});

	return (
		<>
			<Meta title={title} />
			<AuthContainer
				leftImage={<img alt="" src="/images/face.png" />}
				title="Delete Account"
			>
				<StyledForm action={formAction} noValidate={true}>
					<FormMessage isError={state.isError} text={state.message} />
					<Paragraph>
						Deleting your account removes your access and all of your data. This
						cannot be undone.
					</Paragraph>
					<Input.Text
						autoComplete="off"
						errors={toFieldErrors(state.errors?.deleteCode)}
						id="deleteCode"
						inputMode="text"
						label="Type delete to confirm"
						name="deleteCode"
						placeholder="delete"
						required={true}
						spellCheck="false"
					/>
					<SubmitButton id="delete-account">Delete account</SubmitButton>
				</StyledForm>
				<StyledBottomMsg>
					<StyledLink to="/">Cancel</StyledLink>
				</StyledBottomMsg>
			</AuthContainer>
		</>
	);
};

DeleteAccountPage.displayName = "DeleteAccountPage";
export default DeleteAccountPage;
