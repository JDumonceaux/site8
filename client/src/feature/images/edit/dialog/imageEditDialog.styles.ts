import styled from "styled-components";

export const ScrollableContent = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 6px;
`;

export const Form = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1rem 0.125rem 0.5rem 0;
`;

export const FormField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

export const ImagePreviewContainer = styled.div`
  margin-bottom: 1.25rem;
  width: 100%;
`;

export const ImagePreview = styled.img`
  display: block;
  width: 100%;
  max-height: 220px;
  object-fit: cover;
  border-radius: var(--md-sys-shape-corner-small);
  border: 1px solid var(--md-sys-color-outline-variant);
`;

export const FooterButtons = styled.div`
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  width: 100%;
`;

export const FooterSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0 0.375rem;
  width: 100%;
`;

export const FooterMessageArea = styled.div`
  color: var(--md-sys-color-error);
  font-size: var(--md-sys-typescale-body-small-size);
  min-height: 1.25rem;
  padding: 0.375rem 0 0;
`;

export const IdentifyStatusSection = styled.div<{
	readonly $tone: "error" | "info" | "success";
}>`
  color: ${({ $tone }) => {
		switch ($tone) {
			case "error": {
				return "var(--md-sys-color-error)";
			}
			case "success": {
				return "var(--md-sys-color-tertiary)";
			}
			default: {
				return "var(--md-sys-color-on-surface-variant)";
			}
		}
	}};
  font-size: var(--md-sys-typescale-body-small-size);
  min-height: 1rem;
  white-space: pre-wrap;
`;

export const DeleteButtonGroup = styled.div`
  margin-right: auto;
`;

export const WarningText = styled.div`
  color: var(--md-sys-color-error);
  font-size: var(--md-sys-typescale-body-medium-size);
`;
