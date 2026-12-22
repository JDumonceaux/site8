import Layout from "@common/layout/Layout";
import LinkButton from "@common/link/link-button/LinkButton";
import Meta from "@common/meta/Meta";
import { Paragraph } from "@common/typography/Typography";
import type { JSX } from "react";
import styled from "styled-components";

/**
 * 404 page – displayed when a route does not match any page.
 */
const NotFoundPage = (): JSX.Element => (
	<>
		<Meta title="Page not found" />
		<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
			<Centered>
				<Code aria-hidden="true">404</Code>
				<Layout.PageHeader title="Page not found" />
				<Paragraph>
					The page you asked for doesn’t exist or has moved.
				</Paragraph>
				<LinkButton to="/">Go to the home page</LinkButton>
			</Centered>
		</Layout.Main>
	</>
);

NotFoundPage.displayName = "NotFoundPage";
export default NotFoundPage;

const Centered = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
	padding-top: 10vh;
	text-align: center;

	> header {
		justify-content: center;
	}
`;

const Code = styled.div`
	color: var(--md-sys-color-primary);
	font-size: clamp(4rem, 15vw, 8rem);
	font-weight: 300;
	line-height: 1;
`;
