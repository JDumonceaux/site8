import Layout from "@common/layout/Layout";
import LinkButton from "@common/link/link-button/LinkButton";
import Meta from "@common/meta/Meta";
import { Paragraph } from "@common/typography/Typography";
import type { JSX } from "react";
import styled from "styled-components";

/**
 * Error page – shown when an unexpected error occurs.
 */
const ErrorPage = (): JSX.Element => (
	<>
		<Meta title="Something went wrong" />
		<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
			<Centered role="alert">
				<Layout.PageHeader title="Something went wrong" />
				<Paragraph>
					The page could not be shown. Try again in a moment.
				</Paragraph>
				<LinkButton to="/">Go to the home page</LinkButton>
			</Centered>
		</Layout.Main>
	</>
);

export default ErrorPage;
ErrorPage.displayName = "ErrorPage";

const Centered = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
	padding-top: 15vh;
	text-align: center;

	> header {
		justify-content: center;
	}

	h1 {
		color: var(--md-sys-color-error);
	}
`;
