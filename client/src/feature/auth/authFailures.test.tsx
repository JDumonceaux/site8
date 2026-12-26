import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type * as AmplifyAuth from "aws-amplify/auth";
import {
	confirmSignUp,
	deleteUser,
	fetchAuthSession,
	resetPassword,
	updatePassword,
} from "aws-amplify/auth";
import type { JSX } from "react";
import { MemoryRouter } from "react-router-dom";
import ChangePasswordPage from "./ChangePasswordPage";
import ConfirmEmailPage from "./ConfirmEmailPage";
import DeleteAccountPage from "./DeleteAccountPage";
import ForgotPasswordPage from "./ForgotPasswordPage";
import SignoutPage from "./SignoutPage";

vi.mock("aws-amplify/auth", async (importOriginal) => ({
	...(await importOriginal<typeof AmplifyAuth>()),
	confirmSignUp: vi.fn(),
	deleteUser: vi.fn(),
	fetchAuthSession: vi.fn(),
	resetPassword: vi.fn(),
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

	test("shows a failed session check on the sign-out page", async () => {
		vi.mocked(fetchAuthSession).mockRejectedValue(new Error("No session"));
		renderPage(<SignoutPage />);

		await expect(screen.findByRole("alert")).resolves.toHaveTextContent(
			"No session",
		);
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
});
