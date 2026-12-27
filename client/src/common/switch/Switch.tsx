import { CheckIcon } from "@common/icons";
import * as radixSwitch from "@radix-ui/react-switch";
import type { Ref } from "react";

import styled from "styled-components";

const SWITCH_TRACK_WIDTH = 52;
const SWITCH_TRACK_HEIGHT = 32;
const SWITCH_TARGET_HEIGHT = 48;
const SWITCH_TRACK_OUTLINE_WIDTH = 2;
const SWITCH_HANDLE_UNSELECTED_SIZE = 16;
const SWITCH_HANDLE_HOVER_SIZE = 20;
const SWITCH_HANDLE_SELECTED_SIZE = 24;
const SWITCH_HANDLE_PRESSED_SIZE = 28;
const SWITCH_STATE_LAYER_SIZE = 40;
const SWITCH_HANDLE_UNSELECTED_OFFSET = 8;
const SWITCH_HANDLE_SELECTED_OFFSET =
	SWITCH_TRACK_WIDTH - SWITCH_HANDLE_SELECTED_SIZE - 4;
const SWITCH_HANDLE_HOVER_OFFSET =
	SWITCH_HANDLE_UNSELECTED_OFFSET +
	(SWITCH_HANDLE_UNSELECTED_SIZE - SWITCH_HANDLE_HOVER_SIZE) / 2;
const SWITCH_HANDLE_PRESSED_UNSELECTED_OFFSET =
	SWITCH_HANDLE_UNSELECTED_OFFSET +
	(SWITCH_HANDLE_UNSELECTED_SIZE - SWITCH_HANDLE_PRESSED_SIZE) / 2;
const SWITCH_HANDLE_PRESSED_SELECTED_OFFSET =
	SWITCH_HANDLE_SELECTED_OFFSET +
	(SWITCH_HANDLE_SELECTED_SIZE - SWITCH_HANDLE_PRESSED_SIZE) / 2;
const SWITCH_STATE_LAYER_UNSELECTED_OFFSET =
	SWITCH_HANDLE_UNSELECTED_OFFSET +
	SWITCH_HANDLE_UNSELECTED_SIZE / 2 -
	SWITCH_STATE_LAYER_SIZE / 2;
const SWITCH_STATE_LAYER_SELECTED_OFFSET =
	SWITCH_HANDLE_SELECTED_OFFSET +
	SWITCH_HANDLE_SELECTED_SIZE / 2 -
	SWITCH_STATE_LAYER_SIZE / 2;

type SwitchProps = {
	readonly id: string;
	readonly label: string;
	readonly onCheckedChange?: (isChecked: boolean) => void;
	readonly ref?: Ref<HTMLButtonElement>;
} & radixSwitch.SwitchProps;

/**
 * A labeled toggle switch component.
 */
const Switch = ({
	disabled,
	id,
	label,
	onCheckedChange,
	ref,
	...rest
}: SwitchProps) => (
	<StyledWrapper>
		<StyledLabel $disabled={disabled} htmlFor={id}>
			{label}
		</StyledLabel>
		<StyledSwitchRoot
			disabled={disabled}
			id={id}
			ref={ref}
			{...(onCheckedChange !== undefined && { onCheckedChange })}
			{...rest}
		>
			<StyledSwitchThumb>
				<CheckIcon isAriaHidden={true} isFocusable={false} />
			</StyledSwitchThumb>
		</StyledSwitchRoot>
	</StyledWrapper>
);
export default Switch;

const COLOR_TRACK_OFF = "var(--md-sys-color-surface-container-highest)";
const COLOR_TRACK_ON = "var(--md-sys-color-primary)";
const COLOR_HANDLE_OFF = "var(--md-sys-color-outline)";
const COLOR_HANDLE_ON = "var(--md-sys-color-on-primary)";
const COLOR_STATE_LAYER_OFF = "var(--md-sys-color-on-surface)";
const COLOR_STATE_LAYER_ON = "var(--md-sys-color-primary)";

const StyledWrapper = styled.div`
  display: flex;
  align-items: center;
`;

const StyledLabel = styled.label<{ $disabled?: boolean }>`
  padding-inline-end: 16px;
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-body-large-size);
  line-height: 1.5rem;
  opacity: ${({ $disabled }) => ($disabled ? 0.38 : 1)};
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
`;

const StyledSwitchThumb = styled(radixSwitch.Thumb)`
  position: absolute;
  top: 50%;
  left: ${SWITCH_HANDLE_UNSELECTED_OFFSET}px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${SWITCH_HANDLE_UNSELECTED_SIZE}px;
  height: ${SWITCH_HANDLE_UNSELECTED_SIZE}px;
  border-radius: var(--md-sys-shape-corner-full);
  background-color: ${COLOR_HANDLE_OFF};
  color: var(--md-sys-color-primary);
  transform: translateY(-50%);
  transition:
    left var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
    width var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
    height var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
    background-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
  will-change: left, width, height;

  svg {
    width: 16px;
    height: 16px;
    opacity: 0;
    transition: opacity var(--md-sys-motion-duration-short-2) var(--md-sys-motion-easing-standard);
  }

  &[data-state='checked'] {
    left: ${SWITCH_HANDLE_SELECTED_OFFSET}px;
    width: ${SWITCH_HANDLE_SELECTED_SIZE}px;
    height: ${SWITCH_HANDLE_SELECTED_SIZE}px;
    background-color: ${COLOR_HANDLE_ON};
  }

  &[data-state='checked'] svg {
    opacity: 1;
  }

  /* Forced colors drop the background, so draw the handle as a ring. */
  @media (forced-colors: active) {
    border: 2px solid CanvasText;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    svg {
      transition: none;
    }
  }
`;

const StyledSwitchRoot = styled(radixSwitch.Root)`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${SWITCH_TRACK_WIDTH}px;
  height: ${SWITCH_TARGET_HEIGHT}px;
  padding: 0;
  border: 0;
  border-radius: var(--md-sys-shape-corner-full);
  background: transparent;
  isolation: isolate;
  -webkit-tap-highlight-color: transparent;
  cursor: pointer;

  &::before,
  &::after {
    content: "";
    position: absolute;
    top: 50%;
    pointer-events: none;
    border-radius: var(--md-sys-shape-corner-full);
    transform: translateY(-50%);
  }

  &::before {
    left: 0;
    z-index: 0;
    box-sizing: border-box;
    width: ${SWITCH_TRACK_WIDTH}px;
    height: ${SWITCH_TRACK_HEIGHT}px;
    border: ${SWITCH_TRACK_OUTLINE_WIDTH}px solid var(--md-sys-color-outline);
    background-color: ${COLOR_TRACK_OFF};
    transition:
      background-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
      border-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
  }

  &::after {
    left: ${SWITCH_STATE_LAYER_UNSELECTED_OFFSET}px;
    z-index: 1;
    width: ${SWITCH_STATE_LAYER_SIZE}px;
    height: ${SWITCH_STATE_LAYER_SIZE}px;
    background-color: ${COLOR_STATE_LAYER_OFF};
    opacity: 0;
    transition:
      left var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
      background-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
      opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
  }

  &:focus-visible {
    outline: var(--focus-outline-width) solid var(--md-sys-color-secondary);
    outline-offset: var(--focus-outline-offset);
  }

  &[data-state='checked'] {
    &::before {
      border-color: transparent;
      background-color: ${COLOR_TRACK_ON};
    }

    &::after {
      left: ${SWITCH_STATE_LAYER_SELECTED_OFFSET}px;
      background-color: ${COLOR_STATE_LAYER_ON};
    }
  }

  &:hover:not([data-disabled]):not(:active)::after {
    opacity: 0.08;
  }

  &:hover:not([data-disabled]):not(:active)
    ${StyledSwitchThumb}[data-state='unchecked'] {
    left: ${SWITCH_HANDLE_HOVER_OFFSET}px;
    width: ${SWITCH_HANDLE_HOVER_SIZE}px;
    height: ${SWITCH_HANDLE_HOVER_SIZE}px;
    background-color: var(--md-sys-color-on-surface-variant);
  }

  &:hover:not([data-disabled]):not(:active)
    ${StyledSwitchThumb}[data-state='checked'],
  &:focus-visible ${StyledSwitchThumb}[data-state='checked'] {
    background-color: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
  }

  &:focus-visible::after {
    opacity: 0.1;
  }

  &:focus-visible
    ${StyledSwitchThumb}[data-state='unchecked'],
  &:active:not([data-disabled])
    ${StyledSwitchThumb}[data-state='unchecked'] {
    background-color: var(--md-sys-color-on-surface-variant);
  }

  &:active:not([data-disabled])::after {
    opacity: 0.1;
  }

  &:active:not([data-disabled])
    ${StyledSwitchThumb}[data-state='checked'] {
    background-color: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
  }

  &:active:not([data-disabled]) ${StyledSwitchThumb} {
    width: ${SWITCH_HANDLE_PRESSED_SIZE}px;
    height: ${SWITCH_HANDLE_PRESSED_SIZE}px;
  }

  &:active:not([data-disabled])
    ${StyledSwitchThumb}[data-state='unchecked'] {
    left: ${SWITCH_HANDLE_PRESSED_UNSELECTED_OFFSET}px;
  }

  &:active[data-state='checked']
    ${StyledSwitchThumb}[data-state='checked'] {
    left: ${SWITCH_HANDLE_PRESSED_SELECTED_OFFSET}px;
  }

  &[data-disabled] {
    cursor: not-allowed;

    &::before {
      border-color: transparent;
      background-color: var(--md-sys-color-on-surface);
      opacity: 0.12;
    }

    &::after {
      opacity: 0;
    }
  }

  &[data-disabled][data-state='unchecked'] ${StyledSwitchThumb} {
    background-color: var(--md-sys-color-on-surface);
    opacity: 0.38;
  }

  &[data-disabled][data-state='checked'] ${StyledSwitchThumb} {
    background-color: var(--md-sys-color-surface);
    color: var(--md-sys-color-on-surface);

    svg {
      opacity: 0.38;
    }
  }
`;
