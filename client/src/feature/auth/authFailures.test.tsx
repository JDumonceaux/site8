import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type * as AmplifyAuth from "aws-amplify/auth";
import {
	confirmResetPassword,
	confirmSignUp,
	deleteUser,
	fetchAuthSession,
	resetPassword,
	signIn,
	signInWithRedirect,
	signOut,
	updatePassword,
} from "aws-amplify/auth";
import type { JSX } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ChangePasswordPage from "./ChangePasswordPage";
import ConfirmEmailPage from "./ConfirmEmailPage";
import DeleteAccountPage from "./DeleteAccountPage";
import ForgotPasswordPage from "./ForgotPasswordPage";
import ResetPasswordPage from "./ResetPasswordPage";
import SigninPage from "./SigninPage";
import SignoutPage from "./SignoutPage";
import SignupPage from "./SignupPage";

vi.mock("aws-amplify/auth", async (importOriginal) => ({
	...(await importOriginal<typeof AmplifyAuth>()),
	confirmResetPassword: vi.fn(),
	confirmSignUp: vi.fn(),
	deleteUser: vi.fn(),
	fetchAuthSession: vi.fn(),
	resetPassword: vi.fn(),
	signIn: vi.fn(),
	signInWithRedirect: vi.fn(),
	signOut: vi.fn(),
	updatePassword: vi.fn(),
}));

const renderPage = (page: JSX.Element): void => {
	render(<MemoryRouter>{page}</MemoryRouter>);
};

const changePassword = async (confirmPassword: string): Promise<void> => {
	await userEvent.type(screen.getByLabelText("Current password"), "old");
	await userEvent.type(screen.getByLabelText("New password"), "new-password-1");
	await userEvent.type(
		screen.getByLabelText("Confirm new password"),
		confirmPassword,
	);
	await userEvent.click(
		screen.getByRole("button", { name: "Change password" }),
	);
};

describe("auth pages", () => {
	afterEach(() => {
		cleanup();
		vi.resetAllMocks();
	});

	test("does not say the account was deleted when deleting failed", async () => {
		vi.mocked(deleteUser).mockRejectedValue(new Error("Delete refused"));
		renderPage(<DeleteAccountPage />);

		await userEvent.type(screen.getByRole("textbox"), "delete");
		await userEvent.click(
			screen.getByRole("button", { name: "Delete account" }),
		);

		await expect(screen.findByText("Delete refused")).resolves.toBeVisible();
		expect(screen.queryByText("Account deleted successfully")).toBeNull();
	});

	test("does not say the reset email was sent when sending failed", async () => {
		vi.mocked(resetPassword).mockRejectedValue(new Error("Limit reached"));
		renderPage(<ForgotPasswordPage />);

		await userEvent.type(screen.getByRole("textbox"), "a@example.com");
		await userEvent.click(
			screen.getByRole("button", { name: "Send reset code" }),
		);

		await expect(screen.findByText("Limit reached")).resolves.toBeVisible();
		expect(screen.queryByText("Password reset email sent")).toBeNull();
	});

	test("shows why an email could not be confirmed", async () => {
		vi.mocked(confirmSignUp).mockRejectedValue(new Error("Code expired"));
		renderPage(<ConfirmEmailPage />);

		await userEvent.type(screen.getByRole("textbox"), "a@example.com");
		await userEvent.type(screen.getByRole("spinbutton"), "123456");
		await userEvent.click(
			screen.getByRole("button", { name: "Confirm email" }),
		);

		await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
			"Code expired",
		);
	});

	test("shows what is wrong with an invalid confirmation form", async () => {
		renderPage(<ConfirmEmailPage />);

		await userEvent.type(screen.getByRole("textbox"), "not an email");
		await userEvent.click(
			screen.getByRole("button", { name: "Confirm email" }),
		);

		await expect(
			screen.findByText("Invalid email address"),
		).resolves.toBeVisible();
		expect(screen.getByText("Code must be 6 digits")).toBeVisible();
		expect(screen.getByText(/^Validation failed/u)).toBeVisible();
		expect(confirmSignUp).not.toHaveBeenCalled();
	});

	test("does not report success for a sign-in that needs another step", async () => {
		vi.mocked(signIn).mockResolvedValue({
			isSignedIn: false,
			nextStep: { signInStep: "CONFIRM_SIGN_IN_WITH_SMS_CODE" },
		});
		renderPage(<SigninPage />);

		await userEvent.type(
			screen.getByRole("textbox", { name: /^Email address/u }),
			"a@example.com",
		);
		await userEvent.type(screen.getByLabelText("Password"), "password-1");
		await userEvent.click(screen.getByRole("button", { name: "Sign in" }));

		await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
			"another step",
		);
		expect(screen.queryByText("Success")).toBeNull();
	});

	test("shows why signing up with another account failed", async () => {
		vi.mocked(signInWithRedirect).mockRejectedValue(new Error("Not set up"));
		renderPage(<SignupPage />);

		await userEvent.click(
			screen.getByRole("button", { name: "Sign up with Google" }),
		);

		await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
			"Not set up",
		);
	});

	test("shows a failed session check on the sign-out page", async () => {
		vi.mocked(fetchAuthSession).mockRejectedValue(new Error("No session"));
		renderPage(<SignoutPage />);

		await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
			"No session",
		);
	});

	test("does not say you are signed out when signing out failed", async () => {
		const token = { payload: {}, toString: () => "token" };
		vi.mocked(fetchAuthSession).mockResolvedValue({
			tokens: { accessToken: token },
		});
		vi.mocked(signOut).mockRejectedValue(new Error("Offline"));
		renderPage(<SignoutPage />);

		await userEvent.click(
			await screen.findByRole("button", { name: "Sign out" }),
		);

		await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
			"Offline",
		);
		expect(screen.getByRole("button", { name: "Sign out" })).toBeVisible();
	});

	test("does not change the password when the confirmation differs", async () => {
		renderPage(<ChangePasswordPage />);

		await changePassword("new-password-2");

		await expect(
			screen.findByText("Passwords do not match"),
		).resolves.toBeVisible();
		expect(updatePassword).not.toHaveBeenCalled();
	});

	test("changes the password when the confirmation matches", async () => {
		renderPage(<ChangePasswordPage />);

		await changePassword("new-password-1");

		await expect(screen.findByText("Password changed")).resolves.toBeVisible();
		expect(updatePassword).toHaveBeenCalledExactlyOnceWith({
			newPassword: "new-password-1",
			oldPassword: "old",
		});
	});

	test("sets a new password with the emailed code", async () => {
		vi.mocked(resetPassword).mockResolvedValue({
			isPasswordReset: false,
			nextStep: {
				codeDeliveryDetails: {},
				resetPasswordStep: "CONFIRM_RESET_PASSWORD_WITH_CODE",
			},
		});
		render(
			<MemoryRouter initialEntries={["/password/forgot"]}>
				<Routes>
					<Route element={<ForgotPasswordPage />} path="/password/forgot" />
					<Route element={<ResetPasswordPage />} path="/password/reset" />
				</Routes>
			</MemoryRouter>,
		);

		await userEvent.type(screen.getByRole("textbox"), "a@example.com");
		await userEvent.click(
			screen.getByRole("button", { name: "Send reset code" }),
		);
		await userEvent.type(await screen.findByLabelText("Reset code"), "123456");
		await userEvent.type(
			screen.getByLabelText("New password"),
			"new-password-1",
		);
		await userEvent.type(
			screen.getByLabelText("Confirm new password"),
			"new-password-1",
		);
		await userEvent.click(
			screen.getByRole("button", { name: "Reset password" }),
		);

		await expect(screen.findByText("Password reset")).resolves.toBeVisible();
		expect(confirmResetPassword).toHaveBeenCalledExactlyOnceWith({
			confirmationCode: "123456",
			newPassword: "new-password-1",
			username: "a@example.com",
		});
	});

	test("shows why a password could not be reset", async () => {
		vi.mocked(confirmResetPassword).mockRejectedValue(
			new Error("Code expired"),
		);
		renderPage(<ResetPasswordPage />);

		await userEvent.type(
			screen.getByRole("textbox", { name: /^Email address/u }),
			"a@example.com",
		);
		await userEvent.type(screen.getByLabelText("Reset code"), "123456");
		await userEvent.type(
			screen.getByLabelText("New password"),
			"new-password-1",
		);
		await userEvent.type(
			screen.getByLabelText("Confirm new password"),
			"new-password-1",
		);
		await userEvent.click(
			screen.getByRole("button", { name: "Reset password" }),
		);

		await expect(screen.findByText("Code expired")).resolves.toBeVisible();
		expect(screen.queryByText("Password reset")).toBeNull();
	});
});
