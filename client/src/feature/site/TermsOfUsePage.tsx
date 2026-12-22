import Layout from "@common/layout/Layout";
import Meta from "@common/meta/Meta";
import TextLink from "@common/text-link/TextLink";
import { Paragraph, SectionHeading } from "@common/typography/Typography";
import type { JSX } from "react";
import styled from "styled-components";

const TermsOfUsePage = (): JSX.Element | null => {
	const lastUpdated = "2024-03-21";
	const contactEmail = "support@example.com";
	const contactAddress = ["123 Main St.", "Anytown, USA"];

	return (
		<>
			<Meta title="Terms of use" />
			<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
				<Layout.PageHeader title="Terms of use" />
				<Article>
					<Updated>
						Last updated: <time dateTime={lastUpdated}>March 21, 2024</time>
					</Updated>
					<section aria-labelledby="terms-agreement">
						<SectionHeading id="terms-agreement">
							Agreement to our legal terms
						</SectionHeading>
						<Paragraph>
							We are <em>X</em> (“Company,” “we,” “us,” “our”). We operate the
							website example.com (the “Site”) and any related products and
							services that refer or link to these legal terms (collectively,
							the “Services”). You can contact us by email at{" "}
							<TextLink href={`mailto:${contactEmail}`} text={contactEmail} />{" "}
							or by mail to:
						</Paragraph>
						<Address>
							{contactAddress.map((line) => (
								<div key={line}>{line}</div>
							))}
						</Address>
						<Paragraph>
							These Legal Terms constitute a legally binding agreement made
							between you (“you”) and X concerning your access to and use of the
							Services. By accessing the Services, you confirm that you have
							read, understood, and agree to be bound by all of these terms.{" "}
							<strong>
								If you do not agree to all of these terms, do not use the
								Services.
							</strong>
						</Paragraph>
					</section>
					<section aria-labelledby="terms-updates">
						<SectionHeading id="terms-updates">
							Supplemental terms and updates
						</SectionHeading>
						<Paragraph>
							We may post supplemental terms and conditions on the Services from
							time to time, which are incorporated herein by reference. We
							reserve the right to modify these Legal Terms at our sole
							discretion. We’ll alert you to changes by updating the “Last
							updated” date, and you waive any right to specific notice of each
							change. It’s your responsibility to review these terms
							periodically; continued use of the Services constitutes your
							acceptance of the revised terms.
						</Paragraph>
					</section>
				</Article>
			</Layout.Main>
		</>
	);
};

TermsOfUsePage.displayName = "TermsOfUsePage";
export default TermsOfUsePage;

const Article = styled.article`
	max-width: 72ch;
`;

const Updated = styled.div`
	margin-bottom: 24px;
	color: var(--md-sys-color-on-surface-variant);
	font-size: var(--md-sys-typescale-body-medium-size);
`;

const Address = styled.address`
	margin-bottom: 16px;
	font-style: normal;
`;
