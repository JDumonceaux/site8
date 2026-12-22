import Layout from "@common/layout/Layout";
import StyledNavLink from "@common/link/styled-nav-link/StyledNavLink";
import Meta from "@common/meta/Meta";
import { Paragraph } from "@common/typography/Typography";
import type { JSX } from "react";

const SitemapPage = (): JSX.Element | null => (
	<>
		<Meta title="Sitemap" />
		<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
			<Layout.PageHeader title="Sitemap" />
			<Paragraph>
				This is not an actual sitemap — it’s aspirational, representing what I’m
				working towards.
			</Paragraph>
			<nav aria-label="Sitemap">
				<ul>
					<li>
						<StyledNavLink to="/">Home</StyledNavLink>
					</li>
					{/* Add more routes here as they become available */}
				</ul>
			</nav>
		</Layout.Main>
	</>
);

SitemapPage.displayName = "SitemapPage";
export default SitemapPage;
