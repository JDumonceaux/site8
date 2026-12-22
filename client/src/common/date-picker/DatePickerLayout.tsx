import styled from "styled-components";

const getDayTextColor = (
	isSelected: boolean,
	isAdjacentMonth: boolean,
): string => {
	if (isSelected) {
		return "var(--md-sys-color-on-primary)";
	}
	return isAdjacentMonth
		? "var(--md-sys-color-on-surface-variant)"
		: "var(--md-sys-color-on-surface)";
};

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
  box-shadow: var(--shadow-elevated);
  padding: ${({ $variant }) => ($variant === "modal" ? "24px" : "12px")};

  &::backdrop {
    background: color-mix(in srgb, var(--md-sys-color-scrim) 32%, transparent);
  }

  @media (forced-colors: active) {
    border: 1px solid CanvasText;
  }
`;

export const ModalTitle = styled.div`
  margin-bottom: 8px;
  color: var(--md-sys-color-on-surface);
  font-size: var(--font-size-md);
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
  font-size: var(--font-size-sm);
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
  font-size: var(--font-size-md);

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

export const MonthButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--md-sys-color-on-surface);
  cursor: pointer;

  &:hover {
    background: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent);
  }

  &:focus-visible {
    outline: 2px solid var(--md-sys-color-primary);
    outline-offset: -4px;
  }
`;

export const MonthLabel = styled.div`
  flex: 1;
  color: var(--md-sys-color-on-surface);
  text-align: center;
  font-weight: 600;
`;

export const WeekdayRow = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  height: 40px;
`;

export const WeekdayCell = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
	color: var(--md-sys-color-on-surface-variant);
  font-size: var(--font-size-sm);
  font-weight: 500;
`;

export const DayGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  justify-items: center;
  row-gap: 0;
`;

export const DayButton = styled.button<{
	$isAdjacentMonth: boolean;
	$isSelected: boolean;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: min(40px, 100%);
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: ${({ $isSelected }) =>
		$isSelected ? "var(--md-sys-color-primary)" : "transparent"};
	color: ${({ $isAdjacentMonth, $isSelected }) =>
		getDayTextColor($isSelected, $isAdjacentMonth)};
  cursor: pointer;

  &:hover {
    background: ${({ $isSelected }) =>
			$isSelected
				? "var(--md-sys-color-primary)"
				: "color-mix(in srgb, var(--md-sys-color-on-surface) 8%, transparent)"};
  }

  &:focus-visible {
    outline: 2px solid var(--md-sys-color-primary);
    outline-offset: -2px;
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
