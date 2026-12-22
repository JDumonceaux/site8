import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import { type JSX, useEffect } from "react";
import { Provider } from "react-redux";
import { expect, userEvent, within } from "storybook/test";
import styled from "styled-components";
import { hideSnackbar, showSnackbar } from "../../store/snackbarSlice";
import { store } from "../../store/store";
import Snackbar from "./Snackbar";
import useSnackbar, { SnackbarVariants } from "./useSnackbar";

const DemoContainer = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 16px;
	max-width: 600px;
`;

const ButtonGroup = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
`;

const StateStack = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 16px;
	min-height: 120px;
`;

const InteractiveDemo = (): JSX.Element => {
	const { setErrorMessage, setMessage } = useSnackbar();

	return (
		<DemoContainer>
			<ButtonGroup>
				<Button
					onClick={() => setMessage("Your changes were saved", 10_000)}
					variant="filled"
				>
					Info
				</Button>
				<Button
					onClick={() =>
						setErrorMessage("The record could not be deleted", 10_000)
					}
					variant="outlined"
				>
					Error
				</Button>
				<Button
					onClick={() =>
						store.dispatch(
							showSnackbar({
								contents: "The place was added successfully",
								isOpen: true,
								openDurationMs: 10_000,
								showCloseButton: true,
								variant: SnackbarVariants.SUCCESS,
							}),
						)
					}
					variant="tonal"
				>
					Success
				</Button>
				<Button onClick={() => setMessage("Short", 10_000)} variant="text">
					Short
				</Button>
				<Button
					onClick={() =>
						setMessage(
							"The place details were updated. Review the coordinates before generating the report.",
							10_000,
						)
					}
					variant="text"
				>
					Two lines
				</Button>
			</ButtonGroup>
			<Snackbar />
		</DemoContainer>
	);
};

const OpenMessage = ({
	contents,
	showCloseButton = true,
	variant = SnackbarVariants.INFO,
}: {
	readonly contents: string;
	readonly showCloseButton?: boolean;
	readonly variant?: (typeof SnackbarVariants)[keyof typeof SnackbarVariants];
}): JSX.Element => {
	useEffect(() => {
		store.dispatch(
			showSnackbar({
				contents,
				isOpen: true,
				openDurationMs: 10_000,
				showCloseButton,
				variant,
			}),
		);
		return () => {
			store.dispatch(hideSnackbar());
		};
	}, [contents, showCloseButton, variant]);

	return <Snackbar />;
};

const meta = {
	component: Snackbar,
	decorators: [
		(Story): JSX.Element => {
			store.dispatch(hideSnackbar());
			return (
				<Provider store={store}>
					<Story />
				</Provider>
			);
		},
	],
	parameters: {
		controls: { disable: true },
		layout: "fullscreen",
	},
	title: "@common/Snackbar",
} satisfies Meta<typeof Snackbar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
	render: () => <InteractiveDemo />,
};

export const Info: Story = {
	render: () => <OpenMessage contents="Your changes were saved" />,
};

export const ErrorVariant: Story = {
	render: () => (
		<OpenMessage
			contents="The record could not be deleted"
			variant={SnackbarVariants.ERROR}
		/>
	),
};

export const Success: Story = {
	render: () => (
		<OpenMessage
			contents="The place was added successfully"
			variant={SnackbarVariants.SUCCESS}
		/>
	),
};

export const Warning: Story = {
	render: () => (
		<OpenMessage
			contents="The coordinate may need review"
			variant={SnackbarVariants.WARNING}
		/>
	),
};

export const ShortMessage: Story = {
	render: () => <OpenMessage contents="Saved" />,
};

export const TwoLineMessage: Story = {
	render: () => (
		<OpenMessage contents="The place details were updated. Review the coordinates before generating the report." />
	),
};

export const CopyableMessage: Story = {
	render: () => (
		<OpenMessage
			contents="Family 2145 was moved to a different tree"
			showCloseButton={false}
		/>
	),
};

export const StateMatrix: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<StateStack>
			<Button
				onClick={() =>
					store.dispatch(
						showSnackbar({
							contents: "One-line status message",
							isOpen: true,
							openDurationMs: 10_000,
							showCloseButton: false,
							variant: SnackbarVariants.INFO,
						}),
					)
				}
				variant="outlined"
			>
				Show info without close
			</Button>
			<Button
				onClick={() =>
					store.dispatch(
						showSnackbar({
							contents:
								"Two-line status message with enough context for the user to understand the result.",
							isOpen: true,
							openDurationMs: 10_000,
							showCloseButton: true,
							variant: SnackbarVariants.WARNING,
						}),
					)
				}
				variant="outlined"
			>
				Show warning with close
			</Button>
			<Snackbar />
		</StateStack>
	),
};

export const RightToLeft: Story = {
	render: () => (
		<div dir="rtl">
			<OpenMessage
				contents="تم حفظ المكان بنجاح"
				variant={SnackbarVariants.SUCCESS}
			/>
		</div>
	),
};

export const Closed: Story = {
	render: () => <Snackbar />,
};

export const KeyboardInteraction: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const snackbar = await canvas.findByRole("status");
		await expect(snackbar).toHaveAttribute("aria-atomic", "true");
		await userEvent.keyboard("{Escape}");
		await expect(snackbar).toHaveAttribute("aria-hidden", "true");
	},
	render: () => <OpenMessage contents="Press Escape to dismiss" />,
};
