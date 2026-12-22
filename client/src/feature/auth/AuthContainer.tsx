import Card from "@common/card/Card";
import Layout from "@common/layout/Layout";
import type { JSX, ReactNode } from "react";
import styled from "styled-components";

export type AuthContainerProps = {
	/**
	Form or other content to render beside the image
	*/
	children: ReactNode;
	/**
	Optional error object with code and message
	*/
	error?: null | { code: string; message: string };
	/**
	Illustration or graphic shown beside the form on wide windows
	*/
	leftImage: ReactNode;
	/**
	Page title displayed above the form
	*/
	title: string;
};

/**
 * Layout for authentication pages: an illustration beside a form card.
 */
export const AuthContainer = ({
	children,
	error,
	leftImage,
	title,
}: AuthContainerProps): JSX.Element | null => (
	<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
		<Grid>
			<Illustration aria-hidden="true">{leftImage}</Illustration>
			<FormCard>
				<Layout.PageHeader title={title} />
				{error ? (
					<ErrorMessage id="error" role="alert">
						Something went wrong: {error.message}
					</ErrorMessage>
				) : null}
				{children}
			</FormCard>
		</Grid>
	</Layout.Main>
);

AuthContainer.displayName = "AuthContainer";
export default AuthContainer;

const Grid = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	justify-content: center;
	gap: 32px;
	max-width: 940px;
	margin: 32px auto 0;
`;

const Illustration = styled.div`
	display: none;
	flex: 1 1 280px;
	max-width: 400px;

	@media screen and (min-width: 840px) {
		display: block;
	}

	> img {
		max-width: 100%;
		border-radius: var(--md-sys-shape-corner-large);
		box-shadow: var(--md-sys-elevation-level-1);
	}
`;

const FormCard = styled(Card)`
	flex: 1 1 360px;
	max-width: 430px;
	padding: 24px;
`;

const ErrorMessage = styled.div`
	margin-bottom: 16px;
	padding: 12px 16px;
	border-radius: var(--md-sys-shape-corner-small);
	background: var(--md-sys-color-error-container);
	color: var(--md-sys-color-on-error-container);
	font-size: var(--md-sys-typescale-body-medium-size);

	@media (forced-colors: active) {
		border: 1px solid CanvasText;
	}
`;
