import { UI_DEFAULTS } from "@lib/utils/constants";
import {
	AvatarFallback as RadixAvatarFallback,
	AvatarImage as RadixAvatarImage,
	type AvatarProps as RadixAvatarProperties,
	Avatar as RadixAvatarRoot,
} from "@radix-ui/react-avatar";
import type { CSSProperties, JSX } from "react";

import styled from "styled-components";

/**
 * Props for our Avatar:
 * - Omit Radix's own `delayMs` so we can supply a default
 * - Allow specifying a distinct `dataTestId`
 */
export type AvatarProps = Omit<RadixAvatarProperties, "delayMs"> & {
	/**
  Fallback text (e.g. initials) if no `children` provided
  */
	alt?: string;
	/**
  Testing hook
  */
	dataTestId?: string;
	/**
  Seconds before showing fallback (ms)
  */
	delayMs?: number;
	/**
  Diameter in pixels at the default text size
  */
	size?: number;
	/**
  Image URL
  */
	src?: string;
	/**
  Inline style override
  */
	style?: CSSProperties;
};

const getInitials = (name?: string): string =>
	name
		?.trim()
		.split(/\s+/u)
		.map((w) => w[0])
		.join("")
		.toUpperCase() ?? "";

/**
 * A circular avatar that shows an <img> when `src` is valid,
 * otherwise renders initials or custom `children`.
 */
const Avatar = ({
	alt,
	children,
	dataTestId,
	delayMs = UI_DEFAULTS.AVATAR_DEFAULT_DELAY,
	size = UI_DEFAULTS.AVATAR_DEFAULT_SIZE,
	src,
	...rest
}: AvatarProps): JSX.Element | null => {
	const fallbackContent = children ?? getInitials(alt);

	// Basic sanitization: allow only http(s) URLs and paths on this site
	const safeSource =
		src && /^(?:https?:\/\/|\/(?!\/))/u.test(src) ? src : undefined;

	// If no image and no fallback content, render nothing
	if (!safeSource && !fallbackContent) return null;

	return (
		<Root {...rest} data-testid={dataTestId} size={size}>
			{safeSource ? <Image alt={alt ?? "avatar"} src={safeSource} /> : null}
			<Fallback delayMs={delayMs}>{fallbackContent}</Fallback>
		</Root>
	);
};
export default Avatar;

const Root = styled(RadixAvatarRoot)<{ size: number }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  user-select: none;
  border-radius: var(--md-sys-shape-corner-full);
  background-color: var(--md-sys-color-surface-container-low);
  width: ${({ size }) => size / 16}rem;
  height: ${({ size }) => size / 16}rem;
`;

const Image = styled(RadixAvatarImage)`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const Fallback = styled(RadixAvatarFallback)`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--md-sys-color-surface);
  color: var(--md-sys-color-on-surface);
`;
