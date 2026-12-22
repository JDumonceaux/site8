import Layout from "@common/layout/Layout";
import Meta from "@common/meta/Meta";
import { Paragraph } from "@common/typography/Typography";
import type { JSX } from "react";

/**
 * Cookies use page – describes cookie usage on the site.
 */
export const CookiesUsePage = (): JSX.Element => (
	<>
		<Meta title="Cookie use" />
		<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
			<Layout.PageHeader title="Cookie use" />
			<Paragraph>
				No cookies were used or injured in the making of this website.
			</Paragraph>
			<Paragraph>Validated by Betty Crocker</Paragraph>
		</Layout.Main>
	</>
);

CookiesUsePage.displayName = "CookiesUsePage";
export default CookiesUsePage;
