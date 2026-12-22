import DataState from "@common/data-state/DataState";
import Layout from "@common/layout/Layout";
import WithSideMenu from "@common/layout/WithSideMenu";
import LinkButton from "@common/link/link-button/LinkButton";
import Meta from "@common/meta/Meta";
import useMenu from "@feature/menu/useMenu";
import type { MenuItem, Page } from "@site8/shared";
import { type JSX, useDeferredValue } from "react";
import { useLocation } from "react-router-dom";
import styled from "styled-components";
import RenderHtml from "./RenderHtml";
import SubjectMenu from "./SubjectMenu";
import useGenericPage from "./useGenericPage";

type GenericPageProps = {
	readonly title?: string;
};

// Helper to recursively find menu item by URL segments
const findMenuItemByPath = (
	items: MenuItem[] | undefined,
	parentName: string,
	pageName: string,
): MenuItem | undefined => {
	if (!items) return undefined;

	// Find parent item
	const parent = items.find(
		(item) => item.title?.toLowerCase().replaceAll(/\s+/g, "-") === parentName,
	);

	if (!parent?.items) return undefined;

	// Find child item
	return parent.items.find(
		(item) => item.title?.toLowerCase().replaceAll(/\s+/g, "-") === pageName,
	);
};

const GenericPage = ({ title }: GenericPageProps): JSX.Element => {
	const x = useLocation();
	const { getRootMenuItems } = useMenu();

	// Extract URL segments: /programming/atomic-design -> ['programming', 'atomic-design']
	const pathParts = x.pathname.split("/").filter(Boolean);

	let pageId: string;

	if (pathParts.length >= 2) {
		// Two segments: parent/page - look up in menu
		const menuItem = findMenuItemByPath(
			getRootMenuItems(),
			pathParts[0] ?? "",
			pathParts[1] ?? "",
		);
		pageId = menuItem?.id ? String(menuItem.id) : pathParts.join("/");
	} else {
		// Single segment: just use it as-is
		pageId = x.pathname.slice(1);
	}

	const query = useGenericPage(pageId);

	console.log("query data in GenericPage:", pageId);

	const pageData: Page | undefined = query.data;
	const deferredData = useDeferredValue(pageData);

	const pageTitle: string = deferredData?.title ?? title ?? "";

	return (
		<>
			<Meta title={pageTitle} />
			<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
				<WithSideMenu menu={<SubjectMenu />}>
					<DataState
						error={query.error ?? null}
						errorMessage="Unable to load this page."
						isError={query.isError}
						isLoading={query.isLoading}
					>
						<Layout.PageHeader title={pageTitle}>
							{pageData?.id ? (
								<LinkButton to={`/admin/page/edit/${String(pageData.id)}`}>
									Edit
								</LinkButton>
							) : null}
						</Layout.PageHeader>
						<StyledSection>
							<RenderHtml text={deferredData?.text ?? undefined} />
						</StyledSection>
					</DataState>
				</WithSideMenu>
			</Layout.Main>
		</>
	);
};

export default GenericPage;

const StyledSection = styled.section`
  pre {
    > div {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
    }
  }
`;
