import { GlobeIcon, HomeIcon, SearchIcon } from "@common/icons";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import NavigationRail, { type NavigationRailItem } from "./NavigationRail";

const items: readonly NavigationRailItem[] = [
	{ icon: <HomeIcon />, label: "Home", to: "/" },
	{ icon: <GlobeIcon />, label: "Places", to: "/places" },
	{ icon: <SearchIcon />, label: "Search", to: "/search" },
];

const meta = {
	args: {
		expanded: false,
		items,
		label: "Site navigation",
		onExpandedChange: () => {},
	},
	component: NavigationRail,
	decorators: [
		(Story) => (
			<MemoryRouter>
				<Story />
			</MemoryRouter>
		),
	],
	parameters: { layout: "fullscreen" },
	title: "@common/NavigationRail",
} satisfies Meta<typeof NavigationRail>;
export default meta;
type Story = StoryObj<typeof meta>;

const Example = ({
	initiallyExpanded = false,
	modal = false,
}: {
	readonly initiallyExpanded?: boolean;
	readonly modal?: boolean;
}) => {
	const [expanded, setExpanded] = useState(initiallyExpanded);
	return (
		<NavigationRail
			expanded={expanded}
			items={items}
			label="Site navigation"
			modal={modal}
			onExpandedChange={setExpanded}
		/>
	);
};

export const Collapsed: Story = { render: () => <Example /> };
export const Expanded: Story = {
	render: () => <Example initiallyExpanded={true} />,
};
export const Modal: Story = { render: () => <Example modal={true} /> };
// The app puts its settings menu here.
export const WithFooter: Story = {
	args: {
		footer: (
			<div style={{ padding: "16px 0", textAlign: "center" }}>
				Footer content
			</div>
		),
	},
};
