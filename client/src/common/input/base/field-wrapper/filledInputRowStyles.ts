import { css } from "styled-components";

export const filledInputRowStyles = css`
  color: var(--md-sys-color-on-surface);
  background-color: var(--md-sys-color-surface-container-highest);
  border: none;
  border-radius: 0.25rem 0.25rem 0 0;
  box-shadow: inset 0 -1px 0 var(--md-sys-color-on-surface-variant);

  &:hover:not(:has(:is(input, textarea, select):disabled)) {
    background-color: var(--md-sys-color-surface-container-high);
    box-shadow: inset 0 -1px 0 var(--md-sys-color-on-surface);
  }

  &:focus-within {
    box-shadow: inset 0 -2px 0 var(--md-sys-color-primary);
  }

  &:has(:is(input, textarea, select)[aria-invalid="true"]) {
    box-shadow: inset 0 -1px 0 var(--md-sys-color-error);

    &:focus-within {
      box-shadow: inset 0 -2px 0 var(--md-sys-color-error);
    }
  }

  &:has(:is(input, textarea, select):disabled) {
    box-shadow: inset 0 -1px 0
      color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
  }

  &:focus-within label {
    color: var(--md-sys-color-primary);
  }

  &:has(:is(input, textarea, select)[aria-invalid="true"]) label {
    color: var(--md-sys-color-error);
  }

  &:has(:is(input, textarea, select):disabled) label {
    color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
  }
`;
