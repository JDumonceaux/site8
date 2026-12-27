import styled from "styled-components";

export const ComboboxRoot = styled.div`
  position: relative;
  width: 100%;
  min-width: 0;
`;

export const ComboboxList = styled.ul`
  position: fixed;
  inset: auto;
  position-area: block-end span-inline-end;
  position-try-fallbacks: flip-block;
  display: flex;
  flex-direction: column;
  width: anchor-size(width);
  /* Shrinks to the space below, and flips above once that is under 12rem. */
  max-height: max(12rem, min(30rem + 2px, 100% - 0.5rem));
  margin: 0.25rem 0;
  padding: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  list-style: none;
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-extra-small);
  background: var(--md-sys-color-surface-container);
  box-shadow: var(--md-sys-elevation-level-2);
`;

export const ComboboxOption = styled.li<{ $isActive: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 3rem;
  padding: 0.5rem 1rem;
  border-bottom: 1px solid var(--md-sys-color-outline-variant);
  font-size: var(--md-sys-typescale-body-large-size);
  font-family: inherit;
  color: var(--md-sys-color-on-surface);
  background: ${({ $isActive }) => ($isActive ? "var(--md-sys-color-surface-container-high)" : "transparent")};
  outline: ${({ $isActive }) => ($isActive ? "2px solid var(--md-sys-color-primary)" : "none")};
  outline-offset: -2px;
  cursor: pointer;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: var(--md-sys-color-surface-container-high);
  }
`;

export const ComboboxOptionValue = styled.span`
  min-width: 0;
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const ComboboxOptionDetail = styled.span`
  flex-shrink: 0;
  margin-left: auto;
  color: var(--md-sys-color-on-surface-variant);
  white-space: nowrap;
`;

export const ComboboxEmpty = styled.li`
  display: flex;
  align-items: center;
  min-height: 3rem;
  padding: 0.5rem 1rem;
  font-size: var(--md-sys-typescale-body-large-size);
  color: var(--md-sys-color-on-surface-variant);
`;

export const StyledInput = styled.input<{
	$isAlert: boolean;
	$isPathStyle: boolean;
}>`
  min-width: 0;
  height: 3.5rem;
  font-size: var(--md-sys-typescale-body-large-size);
  font-family: inherit;
  color: ${({ $isAlert }) =>
		$isAlert
			? "var(--md-sys-color-on-tertiary-container)"
			: "var(--md-sys-color-on-surface)"};
  background: ${({ $isAlert }) =>
		$isAlert ? "var(--md-sys-color-tertiary-container)" : "transparent"};
  display: inline-flex;
  align-items: center;
  padding: 0 1rem;
  border: none;
  width: 100%;
  line-height: 1.5rem;
  letter-spacing: ${({ $isPathStyle }) => ($isPathStyle ? "0.01em" : "0.03125rem")};
  font-variant-numeric: ${({ $isPathStyle }) =>
		$isPathStyle ? "tabular-nums" : "normal"};

  &::placeholder {
    color: var(--md-sys-color-on-surface-variant);
  }

  &:focus,
  &:focus-visible {
    outline: none;
  }

  &:disabled {
    color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
    cursor: not-allowed;
  }

  &:disabled::placeholder {
    color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
  }

  &[type="date"],
  &[type="datetime-local"],
  &[type="month"],
  &[type="time"],
  &[type="week"] {
    color-scheme: inherit;
  }

  &[type="date"]::-webkit-calendar-picker-indicator,
  &[type="datetime-local"]::-webkit-calendar-picker-indicator,
  &[type="month"]::-webkit-calendar-picker-indicator,
  &[type="time"]::-webkit-calendar-picker-indicator,
  &[type="week"]::-webkit-calendar-picker-indicator {
    color: var(--md-sys-color-on-surface-variant);
    opacity: 1;
  }
`;
