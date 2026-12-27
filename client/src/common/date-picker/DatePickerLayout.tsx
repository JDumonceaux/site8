import IconButton from "@common/button/icon-button/IconButton";
import popoverEntrance from "@common/menus/popoverEntrance";
import styled, { css, keyframes } from "styled-components";

const getDayTextColor = (
	isSelected: boolean,
	isAdjacentMonth: boolean,
	isToday: boolean,
): string => {
	if (isSelected) {
		return "var(--md-sys-color-on-primary)";
	}
	if (isToday) {
		return "var(--md-sys-color-primary)";
	}
	return isAdjacentMonth
		? "var(--md-sys-color-on-surface-variant)"
		: "var(--md-sys-color-on-surface)";
};

const fadeIn = keyframes`
  from { opacity: 0; }
`;

const scrim = css`
  &::backdrop {
    background: color-mix(in srgb, var(--md-sys-color-scrim) 32%, transparent);
    animation: ${fadeIn} var(--md-sys-motion-duration-short-4) var(--md-sys-motion-easing-standard-decelerate);
  }

  @media (prefers-reduced-motion: reduce) {
    &::backdrop {
      animation: none;
    }
  }
`;

export const Panel = styled.dialog<{
	readonly $variant: "docked" | "modal";
}>`
  position: fixed;
  ${({ $variant }) =>
		$variant === "modal"
			? `
        top: 50%;
        left: 50%;
        right: auto;
        margin: 0;
        transform: translate(-50%, -50%);
      `
			: `
        position-anchor: auto;
        top: calc(anchor(bottom, 0px) - 8px);
        right: clamp(16px, anchor(right, 100%), 100vw - 16px - min(360px, 100vw - 32px));
        bottom: auto;
        left: auto;
        position-try-fallbacks: flip-block, --pin-to-bottom;
        margin: 16px 0;
        transform: none;
      `}
  z-index: 1200;
  box-sizing: border-box;
  width: 360px;
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 32px);
  overflow: auto;
  background: var(--md-sys-color-surface-container-high);
  color: var(--md-sys-color-on-surface);
  border: 0;
  border-radius: ${({ $variant }) => ($variant === "modal" ? "28px" : "4px")};
  box-shadow: var(--md-sys-elevation-level-3);
  padding: ${({ $variant }) => ($variant === "modal" ? "24px" : "12px")};
  ${popoverEntrance}

  ${({ $variant }) => $variant === "modal" && scrim}

  @media (forced-colors: active) {
    border: 1px solid CanvasText;
  }
`;

export const ModalTitle = styled.div`
  margin-bottom: 8px;
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-body-large-size);
  line-height: 1.5rem;
`;

export const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
`;

export const DateInputField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 240px;
`;

export const DateInputLabel = styled.label`
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-body-medium-size);
  line-height: 1.25rem;
`;

export const DateInput = styled.input`
  box-sizing: border-box;
  width: 100%;
  height: 56px;
  border: 1px solid var(--md-sys-color-outline);
  border-radius: 4px;
  padding: 0 16px;
  background: transparent;
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-body-large-size);

  &:focus-visible {
    border: 2px solid var(--md-sys-color-primary);
    outline: none;
  }

  &[aria-invalid="true"] {
    border-color: var(--md-sys-color-error);
  }
`;

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
`;

export const MonthButton = styled(IconButton)`
  width: 48px;
  height: 48px;

  &:focus-visible {
    outline-offset: -4px;
  }
`;

export const MonthLabel = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--md-sys-color-on-surface);
  font-weight: 600;
`;

export const YearSelect = styled.select`
  height: 48px;
  padding: 0 4px;
  border: 0;
  border-radius: var(--md-sys-shape-corner-small);
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:hover {
    background: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent);
  }

  &:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: -4px;
  }

  option {
    background: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface);
  }
`;

export const DayGrid = styled.table`
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
`;

export const DayCell = styled.td`
  padding: 0;
`;

export const WeekdayCell = styled.th`
  height: 40px;
  padding: 0;
  text-align: center;
  vertical-align: middle;
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-medium-size);
  font-weight: 500;
`;

export const DayButton = styled.button<{
	$isAdjacentMonth: boolean;
	$isSelected: boolean;
	$isToday: boolean;
}>`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  width: min(40px, 100%);
  height: 40px;
  margin-inline: auto;
  padding: 0;
  border: ${({ $isToday }) => ($isToday ? "1px solid var(--md-sys-color-primary)" : "0")};
  border-radius: 50%;
  background: ${({ $isSelected }) =>
		$isSelected ? "var(--md-sys-color-primary)" : "transparent"};
	color: ${({ $isAdjacentMonth, $isSelected, $isToday }) =>
		getDayTextColor($isSelected, $isAdjacentMonth, $isToday)};
  cursor: pointer;

  &:hover {
    background: ${({ $isSelected }) =>
			$isSelected
				? "var(--md-sys-color-primary)"
				: "color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent)"};
  }

  &:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: 2px;
  }

  ${({ $isSelected }) =>
		$isSelected &&
		`
    @media (forced-colors: active) {
      forced-color-adjust: none;

      &, &:hover { background: Highlight; color: HighlightText; }
      &:focus-visible { outline-color: CanvasText; outline-offset: 2px; }
    }
  `}
`;
