import type { JSX } from "react";

import styled from "styled-components";

/**
 * Application footer with automatic year update.
 */
const Footer = ({ children }: { children: React.ReactNode }): JSX.Element => {
	return <FooterContainer data-testid="footer">{children}</FooterContainer>;
};
export default Footer;

// --------------------------------------------------------------------------------
// Styled Components
// --------------------------------------------------------------------------------

const FooterContainer = styled.footer`
  /* native <footer> already implies role="contentinfo" */
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 20;
  display: flex;
  box-sizing: border-box;
  width: 100%;
  height: var(--layout-footer-height, 3.5rem);
  padding: 0.25rem 1rem;
  border-top: 1px solid var(--md-sys-color-outline-variant);
  background: var(--md-sys-color-surface);

  @media print {
    display: none;
  }
`;
