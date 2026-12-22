import type { Meta, StoryObj } from "@storybook/react";
import Avatar, { type AvatarProps as AvatarProperties } from "./Avatar";

// Avatar only accepts http(s) URLs, so resolve the local file to a full URL.
const LOCAL_IMAGE = new URL("favicon.svg", document.baseURI).href;

const meta: Meta<AvatarProperties> = {
	// Default props applied to all stories
	args: {
		alt: "User Name",
		size: 40,
		src: LOCAL_IMAGE,
	},
	argTypes: {
		alt: {
			control: "text",
			description: "Accessible alt text / fallback initials",
		},
		size: { control: "number", description: "Diameter in pixels" },
		// Expose controls for interactive tweaking
		src: { control: "text", description: "Image URL (http(s) only)" },
	},
	component: Avatar,
	parameters: {
		docs: {
			description: {
				component:
					"A circular avatar. Falls back to initials (from `alt`) or custom children.",
			},
		},
	},
	title: "@common/Avatar",
};
export default meta;

type Story = StoryObj<AvatarProperties>;

export const Default: Story = {
	// no need to re-specify args here, uses meta.args
};

export const FallbackInitials: Story = {
	args: {
		alt: "Jane Doe",
		src: undefined,
	},
	name: "Fallback → Initials",
};

export const CustomChild: Story = {
	args: {
		children: <span>👤</span>,
		src: undefined,
	},
	name: "Custom Child",
};
