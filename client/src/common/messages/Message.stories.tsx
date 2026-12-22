import type { Meta, StoryObj } from "@storybook/react";
import Message from "./Message";

const meta = {
	args: { text: "Select a person to see their details." },
	argTypes: {
		text: {
			control: "text",
			description: "Nothing is rendered when the text is empty.",
		},
		tone: {
			control: "select",
			options: ["default", "error", "loading", "muted"],
		},
	},
	component: Message,
	title: "@common/Message",
} satisfies Meta<typeof Message>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ErrorTone: Story = {
	args: { text: "The record could not be saved.", tone: "error" },
};
export const LoadingTone: Story = {
	args: { text: "Loading people...", tone: "loading" },
};
export const MutedTone: Story = {
	args: { text: "No matching people.", tone: "muted" },
};
export const RichText: Story = {
	args: {
		text: (
			<>
				No results for <strong>Carse</strong>.
			</>
		),
	},
	parameters: { controls: { exclude: ["text"] } },
};
export const Presets: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<>
			<Message.Loading />
			<Message.NoData />
			<Message.Error />
		</>
	),
};
