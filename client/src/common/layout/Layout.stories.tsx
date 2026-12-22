import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import type { JSX } from "react";
import { MemoryRouter } from "react-router-dom";
import { expect, within } from "storybook/test";
import Layout, { AppBarActions } from "./Layout";

const BrokenPage = (): JSX.Element => {
	throw new Error("The page could not be shown.");
};

const meta = {
	args: {
		children: (
			<Layout.Content topPadding="1rem">
				<Layout.PageHeader title="Places" />
				Page content
			</Layout.Content>
		),
	},
	argTypes: { children: { control: false } },
	component: Layout,
	decorators: [
		(Story) => (
			<MemoryRouter>
				<Story />
			</MemoryRouter>
		),
	],
	title: "@common/Layout",
} satisfies Meta<typeof Layout>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAvatar: Story = { args: { hasAvatar: true } };
export const WithAppBarActions: Story = {
	args: {
		children: (
			<>
				<AppBarActions>
					<Button size="sm">Print</Button>
				</AppBarActions>
				Page content
			</>
		),
	},
};
export const WithFooter: Story = {
	args: {
		children: (
			<>
				Page content
				<Layout.Footer>
					<Button size="sm">Save</Button>
				</Layout.Footer>
			</>
		),
	},
};

// Logs the error to the console, as it does in the app.
export const PageError: Story = {
	args: { children: <BrokenPage /> },
	play: async ({ canvasElement }) => {
		await expect(
			await within(canvasElement).findByRole("alert"),
		).toHaveTextContent("The page could not be shown.");
	},
};

export const PageHeaderWithActions: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Layout.PageHeader title="Places">
			<Button size="sm">Add place</Button>
		</Layout.PageHeader>
	),
};
export const PageTitleWithContent: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Layout.PageTitle title="Trees">
			<span>3 trees</span>
		</Layout.PageTitle>
	),
};
