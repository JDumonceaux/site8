import { SectionHeading } from "@common/typography/Typography";
import type { JSX } from "react";
import { NavLink } from "react-router-dom";
import styled from "styled-components";

type MenuGroup = {
	readonly links: readonly { readonly label: string; readonly to: string }[];
	readonly title: string;
};

const GROUPS: readonly MenuGroup[] = [
	{
		links: [
			{ label: "Accessibility", to: "/accessibility" },
			{ label: "Code snippets", to: "/code-snippets" },
			{ label: "HTML", to: "/html" },
			{ label: "JavaScript", to: "/javascript" },
			{ label: "Next.js", to: "/nextjs" },
			{ label: "Node.js", to: "/nodejs" },
			{ label: "Programming", to: "/programming" },
			{ label: "Python", to: "/python" },
			{ label: "React", to: "/react" },
			{ label: "TypeScript", to: "/typescript" },
			{ label: "Web", to: "/web" },
		],
		title: "Programming",
	},
	{
		links: [
			{ label: "Design", to: "/design" },
			{ label: "React A-Z", to: "/react-a-z" },
		],
		title: "Design and development",
	},
	{ links: [{ label: "AWS", to: "/aws" }], title: "Cloud and infrastructure" },
	{
		links: [
			{ label: "Interview questions", to: "/interview-questions" },
			{ label: "Management", to: "/management" },
		],
		title: "Career and management",
	},
	{
		links: [
			{ label: "Images", to: "/images" },
			{ label: "Travel", to: "/travel" },
			{ label: "Yachts", to: "/yachts" },
		],
		title: "Content and media",
	},
	{
		links: [{ label: "Test grid", to: "/react/testing/test-grid" }],
		title: "Testing",
	},
];

const HomeMenu = (): JSX.Element => (
	<Nav aria-label="Topics">
		{GROUPS.map((group) => (
			<Group key={group.title}>
				<SectionHeading>{group.title}</SectionHeading>
				<Links>
					{group.links.map((link) => (
						<li key={link.to}>
							<MenuLink to={link.to}>{link.label}</MenuLink>
						</li>
					))}
				</Links>
			</Group>
		))}
	</Nav>
);

HomeMenu.displayName = "HomeMenu";

export default HomeMenu;

const Nav = styled.nav`
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
	gap: 16px;
	padding-block: 24px;
`;

const Group = styled.section`
	padding: 16px 8px 8px;
	border-radius: var(--md-sys-shape-corner-large);
	background: var(--md-sys-color-surface-container-low);

	> [role="heading"] {
		margin: 0 8px 8px;
	}
`;

const Links = styled.ul`
	margin: 0;
	padding: 0;
	list-style: none;
`;

const MenuLink = styled(NavLink)`
	display: flex;
	align-items: center;
	min-height: 40px;
	padding: 0 12px;
	border-radius: var(--md-sys-shape-corner-full);
	color: var(--md-sys-color-on-surface);
	font-size: var(--md-sys-typescale-label-large-size);
	font-weight: var(--md-sys-typescale-label-large-weight);
	text-decoration: none;

	&:hover {
		background: color-mix(
			in srgb,
			var(--md-sys-color-on-surface) 8%,
			transparent
		);
		text-decoration: none;
	}

	&:focus-visible {
		outline: 3px solid var(--md-sys-color-secondary);
		outline-offset: -3px;
	}
`;
