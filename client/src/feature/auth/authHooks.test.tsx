import { act, cleanup, renderHook } from "@testing-library/react";
import type * as AmplifyAuth from "aws-amplify/auth";
import {
	confirmSignUp,
	fetchAuthSession,
	fetchDevices,
	fetchUserAttributes,
	getCurrentUser,
	resendSignUpCode,
	signUp,
} from "aws-amplify/auth";
import type { JSX, ReactNode } from "react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useAuthState } from "./useAuthState";
import { useSession } from "./useSession";
import { useSignUp } from "./useSignUp";

vi.mock("aws-amplify/auth", async (importOriginal) => ({
	...(await importOriginal<typeof AmplifyAuth>()),
	confirmSignUp: vi.fn(),
	fetchAuthSession: vi.fn(),
	fetchDevices: vi.fn(),
	fetchUserAttributes: vi.fn(),
	getCurrentUser: vi.fn(),
	resendSignUpCode: vi.fn(),
	signUp: vi.fn(),
}));

const EMAIL = "a@example.com";
const CODE_DELIVERY = {
	deliveryMedium: "EMAIL",
	destination: EMAIL,
} as const;

const wrapper = ({
	children,
}: {
	readonly children: ReactNode;
}): JSX.Element => (
	<MemoryRouter initialEntries={["/signup"]}>{children}</MemoryRouter>
);

const renderAuth = () =>
	renderHook(
		() => {
			const state = useAuthState();
			return {
				path: useLocation().pathname,
				session: useSession(state),
				signUp: useSignUp(state),
				state,
			};
		},
		{ wrapper },
	).result;

afterEach(() => {
	cleanup();
	vi.resetAllMocks();
});

describe("useSignUp", () => {
	const autoSignIn = vi.fn<() => Promise<void>>();

	test.each([
		[
			"asks for the emailed code",
			{ codeDeliveryDetails: CODE_DELIVERY, signUpStep: "CONFIRM_SIGN_UP" },
			"/confirm",
		],
		["goes home when nothing is left to do", { signUpStep: "DONE" }, "/"],
	] as const)("%s", async (_name, nextStep, path) => {
		vi.mocked(signUp).mockResolvedValue({ isSignUpComplete: false, nextStep });
		const result = renderAuth();
		await act(async () =>
			result.current.signUp.authSignUp(EMAIL, "password-1", autoSignIn),
		);

		expect(signUp).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({ password: "password-1", username: EMAIL }),
		);
		expect(result.current.path).toBe(path);
		expect(autoSignIn).not.toHaveBeenCalled();
		expect(result.current.state.isLoading).toBe(false);
	});

	test("signs in after the code when Cognito allows it", async () => {
		vi.mocked(confirmSignUp).mockResolvedValue({
			isSignUpComplete: true,
			nextStep: { signUpStep: "COMPLETE_AUTO_SIGN_IN" },
		});
		autoSignIn.mockResolvedValue();
		const result = renderAuth();
		await act(async () =>
			result.current.signUp.authConfirmSignUp(EMAIL, "123456", autoSignIn),
		);

		expect(confirmSignUp).toHaveBeenCalledExactlyOnceWith({
			confirmationCode: "123456",
			username: EMAIL,
		});
		expect(autoSignIn).toHaveBeenCalledOnce();
	});

	test("does not report a failed automatic sign-in as a failed sign-up", async () => {
		const log = vi.spyOn(console, "error").mockReturnValue();
		vi.mocked(confirmSignUp).mockResolvedValue({
			isSignUpComplete: true,
			nextStep: { signUpStep: "COMPLETE_AUTO_SIGN_IN" },
		});
		autoSignIn.mockRejectedValue(new Error("No session"));
		const result = renderAuth();
		await act(async () =>
			result.current.signUp.authConfirmSignUp(EMAIL, "123456", autoSignIn),
		);

		expect(result.current.state.error).toBeNull();
		expect(log).toHaveBeenCalledOnce();
	});

	test("keeps the reason when a new code could not be sent", async () => {
		vi.mocked(resendSignUpCode).mockRejectedValue(new Error("Limit reached"));
		const result = renderAuth();
		await act(async () => {
			await expect(
				result.current.signUp.authResendConfirmationCode(EMAIL),
			).rejects.toThrow("Limit reached");
		});

		expect(result.current.state.error?.message).toBe("Limit reached");
		expect(result.current.state.isLoading).toBe(false);
	});
});

describe("useSession", () => {
	const tokens = {
		accessToken: { payload: { sub: "access" } },
		idToken: { payload: { sub: "id" } },
	};

	test("stores the tokens, and clears them once the session is gone", async () => {
		vi.mocked(fetchAuthSession).mockResolvedValueOnce({ tokens });
		const result = renderAuth();
		await act(async () => result.current.session.authFetchAuthSession());

		expect(result.current.state.accessToken).toBe(tokens.accessToken);
		expect(result.current.state.idToken).toBe(tokens.idToken);

		vi.mocked(fetchAuthSession).mockResolvedValueOnce({});
		await act(async () => result.current.session.authFetchAuthSession());

		expect(result.current.state.accessToken).toBeUndefined();
		expect(result.current.state.idToken).toBeUndefined();
	});

	test("asks for new tokens on a refresh instead of the stored ones", async () => {
		vi.mocked(fetchAuthSession).mockResolvedValue({ tokens });
		const result = renderAuth();
		await act(async () => result.current.session.authRefreshAuthSession());

		expect(fetchAuthSession).toHaveBeenCalledExactlyOnceWith({
			forceRefresh: true,
		});
		expect(result.current.state.accessToken).toBe(tokens.accessToken);
	});

	test("stores who is signed in", async () => {
		vi.mocked(getCurrentUser).mockResolvedValue({
			userId: "42",
			username: "ada",
		});
		vi.mocked(fetchUserAttributes).mockResolvedValue({ email: EMAIL });
		const result = renderAuth();
		await act(async () => {
			await result.current.session.authGetCurrentUser();
			await result.current.session.authFetchUserAttributes();
		});

		expect(result.current.state).toMatchObject({
			email: EMAIL,
			userId: "42",
			username: "ada",
		});
	});

	test("returns the user's devices", async () => {
		const devices = [{ attributes: {}, id: "phone" }];
		vi.mocked(fetchDevices).mockResolvedValue(devices);
		const result = renderAuth();

		await act(async () => {
			await expect(result.current.session.authFetchDevices()).resolves.toBe(
				devices,
			);
		});
	});
});
