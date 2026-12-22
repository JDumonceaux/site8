import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import NavigationDrawer, { NavigationDrawerLink } from "./NavigationDrawer";

const meta = {
	args: {
		children: null,
		isOpen: false,
		label: "Site navigation",
		onClose: () => {},
		variant: "modal",
	},
	component: NavigationDrawer,
	decorators: [
		(Story) => (
			<MemoryRouter>
				<Story />
			</MemoryRouter>
		),
	],
	parameters: { layout: "fullscreen" },
	title: "@common/NavigationDrawer",
} satisfies Meta<typeof NavigationDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;

const Example = ({ variant }: { readonly variant: "modal" | "standard" }) => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<Button onClick={() => setOpen(!open)}>Toggle navigation</Button>
			<NavigationDrawer
				isOpen={open}
				label="Site navigation"
				onClose={() => setOpen(false)}
				variant={variant}
			>
				<NavigationDrawerLink end={true} to="/">
					Home
				</NavigationDrawerLink>
				<NavigationDrawerLink to="/places">Places</NavigationDrawerLink>
				<NavigationDrawerLink to="/sources">Sources</NavigationDrawerLink>
			</NavigationDrawer>
		</>
	);
};

export const Modal: Story = { render: () => <Example variant="modal" /> };
export const Standard: Story = { render: () => <Example variant="standard" /> };
