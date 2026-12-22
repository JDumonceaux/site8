import Layout from "@common/layout/Layout";
import Meta from "@common/meta/Meta";
import { Paragraph } from "@common/typography/Typography";
import type { JSX } from "react";

/**
 * Privacy policy page – outlines data collection practices.
 */
const PrivacyPolicyPage = (): JSX.Element => (
	<>
		<Meta title="Privacy policy" />
		<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
			<Layout.PageHeader title="Privacy policy" />
			<Paragraph>
				No personally identifiable data is collected on this website except in
				conjunction with site security.
			</Paragraph>
		</Layout.Main>
	</>
);

PrivacyPolicyPage.displayName = "PrivacyPolicyPage";
export default PrivacyPolicyPage;
