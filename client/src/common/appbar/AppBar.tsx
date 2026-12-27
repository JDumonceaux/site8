import IconButton from "@common/button/icon-button/IconButton";
import { FileIcon, GlobeIcon, HomeIcon, MenuIcon } from "@common/icons";
import StyledLink from "@common/link/styled-link/StyledLink";
import NavigationDrawer, {
	NavigationDrawerLink,
} from "@common/navigation/NavigationDrawer";
import { APP_NAME } from "@lib/utils/constants";
import {
	type JSX,
	type ReactNode,
	useState,
	useSyncExternalStore,
} from "react";
import styled, { keyframes } from "styled-components";

type AppBarVariant = "center-aligned" | "large" | "medium" | "small";

type AppBarProps = {
	readonly actions?: ReactNode;
	readonly avatar?: ReactNode;
	readonly leading?: ReactNode;
	/**
	Shown after the page links in the navigation drawer.
	*/
	readonly navigationFooter?: ReactNode;
	readonly onNavigationOpenChange?: (isOpen: boolean) => void;
	readonly title?: ReactNode;
	readonly variant?: AppBarVariant;
};

const APP_BAR_NAVIGATION_ITEMS = [
	{
		icon: HomeIcon,
		items: [
			{ label: "Home", path: "/" },
			{ label: "Sitemap", path: "/sitemap" },
		],
		label: "Site",
	},
	{
		icon: FileIcon,
		items: [
			{ label: "React", path: "/react" },
			{ label: "React A-Z", path: "/react-a-z" },
			{ label: "TypeScript", path: "/typescript" },
			{ label: "JavaScript", path: "/javascript" },
			{ label: "HTML", path: "/html" },
			{ label: "Accessibility", path: "/accessibility" },
			{ label: "Design", path: "/design" },
			{ label: "Web", path: "/web" },
			{ label: "Node.js", path: "/nodejs" },
			{ label: "Next.js", path: "/nextjs" },
			{ label: "Python", path: "/python" },
			{ label: "AWS", path: "/aws" },
			{ label: "Programming", path: "/programming" },
			{ label: "Code Snippets", path: "/code-snippets" },
			{ label: "Interview Questions", path: "/interview-questions" },
			{ label: "Management", path: "/management" },
		],
		label: "Topics",
	},
	{
		icon: GlobeIcon,
		items: [
			{ label: "Travel", path: "/travel" },
			{ label: "Images", path: "/images" },
			{ label: "Yachts", path: "/yachts" },
			{ label: "Tests", path: "/tests" },
		],
		label: "Collections",
	},
] as const;

// Includes print so an open drawer stays standard, which print hides. The modal
// drawer would cover the page.
const DESKTOP_QUERY = "print, (min-width: 1200px)";
const subscribeToViewport = (notify: () => void): (() => void) => {
	const media = globalThis.matchMedia(DESKTOP_QUERY);
	media.addEventListener("change", notify);
	return () => {
		media.removeEventListener("change", notify);
	};
};
const isDesktopViewport = (): boolean =>
	globalThis.matchMedia(DESKTOP_QUERY).matches;

const AppBar = ({
	actions,
	avatar,
	leading,
	navigationFooter,
	onNavigationOpenChange,
	title = APP_NAME,
	variant = "small",
}: AppBarProps): JSX.Element => {
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const isDesktop = useSyncExternalStore(
		subscribeToViewport,
		isDesktopViewport,
		() => false,
	);

	const setNavigationOpen = (isOpen: boolean): void => {
		setIsMenuOpen(isOpen);
		onNavigationOpenChange?.(isOpen);
	};

	return (
		<>
			<AppBarContainer $variant={variant}>
				<SkipNav href="#main-content">Skip to main content</SkipNav>
				<TopRow>
					<LeadingArea>
						{leading ?? (
							<AppBarIconButton
								aria-expanded={isMenuOpen}
								aria-label="Toggle navigation menu"
								onClick={() => {
									setNavigationOpen(!isMenuOpen);
								}}
							>
								<MenuIcon />
							</AppBarIconButton>
						)}
					</LeadingArea>
					<TitleArea $variant={variant}>
						<TitleLink
							aria-label={
								typeof title === "string" ? `${title} home` : undefined
							}
							to="/"
							variant="light"
						>
							{title}
						</TitleLink>
					</TitleArea>
					<TrailingArea>
						{actions}
						{avatar ? (
							<AvatarArea aria-label="User menu">{avatar}</AvatarArea>
						) : null}
					</TrailingArea>
				</TopRow>
			</AppBarContainer>
			<NavigationDrawer
				isOpen={isMenuOpen}
				label="Site navigation"
				onClose={() => {
					setNavigationOpen(false);
				}}
				variant={isDesktop ? "standard" : "modal"}
			>
				{APP_BAR_NAVIGATION_ITEMS.map(({ icon: Icon, items, label }) => (
					<NavigationGroup aria-label={label} key={label}>
						<NavigationHeading>{label}</NavigationHeading>
						{items.map(({ label: itemLabel, path }) => (
							<NavigationDrawerLink
								end={true}
								key={path}
								onClick={() => {
									if (!isDesktop) setNavigationOpen(false);
								}}
								to={path}
							>
								<Icon isAriaHidden={true} />
								{itemLabel}
							</NavigationDrawerLink>
						))}
					</NavigationGroup>
				))}
				{navigationFooter ? (
					<NavigationFooter>{navigationFooter}</NavigationFooter>
				) : null}
			</NavigationDrawer>
		</>
	);
};

export default AppBar;

// Grows with the browser's text size.
const TOP_ROW_HEIGHT = "var(--layout-header-height, 64px)";

const getAppBarHeight = (variant: AppBarVariant): string => {
	if (variant === "large") return `calc(${TOP_ROW_HEIGHT} + max(88px, 5.5rem))`;
	if (variant === "medium") return `calc(${TOP_ROW_HEIGHT} + max(48px, 3rem))`;
	return TOP_ROW_HEIGHT;
};

// Holds one color, and only applies once the page has scrolled by 1px.
const scrolledBackground = keyframes`
  from, to { background: var(--md-sys-color-surface-container); }
`;

const AppBarContainer = styled.header<{
	readonly $variant: AppBarVariant;
}>`
  position: sticky;
  top: 0;
  left: 0;
  z-index: var(--z-index-app-header, 100);
  width: 100%;
  height: ${({ $variant }) => getAppBarHeight($variant)};
  box-sizing: border-box;
  background: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);

  @supports (animation-timeline: scroll()) {
    animation: ${scrolledBackground} linear forwards;
    animation-timeline: scroll(root);
    animation-range: 1px 100%;
  }

  @media print {
    display: none;
  }
`;

const NavigationGroup = styled.fieldset`
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  & + & {
    border-top: 1px solid var(--md-sys-color-outline-variant);
    margin-top: 8px;
    padding-top: 8px;
  }
`;

const NavigationFooter = styled.div`
  border-top: 1px solid var(--md-sys-color-outline-variant);
  margin-top: 8px;
  padding-top: 8px;
`;

const NavigationHeading = styled.div`
  padding: 8px 28px;
  color: var(--md-sys-color-on-surface-variant);
  font-size: 0.75rem;
  font-weight: 500;
`;

const TopRow = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr) auto;
  align-items: center;
  width: 100%;
  height: ${TOP_ROW_HEIGHT};
  box-sizing: border-box;
  padding: 0 4px;
`;

const LeadingArea = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const getTitlePlacement = (variant: AppBarVariant): string => {
	if (variant === "medium" || variant === "large") {
		return `position: absolute; top: ${TOP_ROW_HEIGHT}; left: 64px; height: max(48px, 3rem);`;
	}
	return variant === "center-aligned" ? "justify-content: center;" : "";
};

const TitleArea = styled.div<{ readonly $variant: AppBarVariant }>`
  display: flex;
  align-items: ${({ $variant }) =>
		$variant === "medium" || $variant === "large" ? "flex-end" : "center"};
  min-width: 0;
  height: 100%;
  padding-inline: ${({ $variant }) =>
		$variant === "center-aligned" ? "48px" : "12px"};
  ${({ $variant }) => getTitlePlacement($variant)}
`;

const TitleLink = styled(StyledLink)`
  min-width: 0;
  overflow: hidden;
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-title-large-size);
  line-height: var(--md-sys-typescale-title-large-line-height);
  font-weight: var(--md-sys-typescale-title-large-weight);
  letter-spacing: var(--md-sys-typescale-title-large-tracking);
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
  }
`;

const TrailingArea = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  min-width: 48px;
`;

const AvatarArea = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  min-height: 48px;
`;

const AppBarIconButton = styled(IconButton)`
  width: 48px;
  height: 48px;
  padding: 0;
  border-radius: 50%;
  color: var(--md-sys-color-on-surface);
`;

const SkipNav = styled.a`
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  height: 48px;
  padding: 0 16px;
  background: var(--md-sys-color-primary);
  color: var(--md-sys-color-on-primary);
  white-space: nowrap;

  &:not(:focus) {
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;
