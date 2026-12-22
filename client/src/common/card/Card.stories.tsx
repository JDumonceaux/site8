import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import styled from "styled-components";
import Card, {
	CardAction,
	CardActions,
	CardContent,
	CardHeader,
	CardTitle,
} from "./Card";

const Row = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	gap: 16px;
	> * { width: 260px; }
`;

const meta = {
	args: { variant: "outlined" },
	component: Card,
	parameters: {
		docs: {
			description: {
				component:
					"Use Card for content with independent controls. Use CardAction for a single whole-card action without nested interactive elements.",
			},
		},
	},
	title: "@common/Card",
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Variants: Story = {
	render: () => (
		<Row>
			{(["elevated", "filled", "outlined"] as const).map((variant) => (
				<Card key={variant} variant={variant}>
					<CardHeader>
						<CardTitle>{variant}</CardTitle>
					</CardHeader>
					<CardContent>Details about this record.</CardContent>
					<CardActions>
						<Button variant="text">View</Button>
					</CardActions>
				</Card>
			))}
		</Row>
	),
};

export const Actionable: Story = {
	render: () => (
		<Row>
			{(["elevated", "filled", "outlined"] as const).map((variant) => (
				<CardAction key={variant} onClick={fn()} variant={variant}>
					<span style={{ display: "block", padding: 16 }}>
						Open {variant} record
					</span>
				</CardAction>
			))}
			<CardAction disabled={true}>
				<span style={{ display: "block", padding: 16 }}>Unavailable</span>
			</CardAction>
		</Row>
	),
};

export const RightToLeft: Story = {
	render: () => (
		<div dir="rtl">
			<Card>
				<CardHeader>
					<CardTitle>Record details</CardTitle>
				</CardHeader>
				<CardContent>Details about this record.</CardContent>
				<CardActions>
					<Button variant="text">Save</Button>
				</CardActions>
			</Card>
		</div>
	),
};
