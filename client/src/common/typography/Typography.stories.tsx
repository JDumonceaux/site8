import type { Meta, StoryObj } from "@storybook/react";
import { Paragraph, SectionHeading } from "./Typography";

const meta = {
	parameters: { controls: { disable: true } },
	title: "@common/Typography",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Heading: Story = {
	render: () => <SectionHeading>Family history</SectionHeading>,
};
export const BodyText: Story = {
	render: () => (
		<Paragraph>
			Records are grouped by family. Select a person to see their events,
			sources and relatives.
		</Paragraph>
	),
};
export const HeadingWithParagraphs: Story = {
	render: () => (
		<>
			<SectionHeading>Family history</SectionHeading>
			<Paragraph>Records are grouped by family.</Paragraph>
			<Paragraph>Select a person to see their events and sources.</Paragraph>
		</>
	),
};
