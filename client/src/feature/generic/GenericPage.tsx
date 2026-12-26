import DataState from "@common/data-state/DataState";
import Layout from "@common/layout/Layout";
import WithSideMenu from "@common/layout/WithSideMenu";
import LinkButton from "@common/link/link-button/LinkButton";
import Meta from "@common/meta/Meta";
import useMenu from "@feature/menu/useMenu";
import type { Page } from "@site8/shared";
import { type JSX, useDeferredValue } from "react";
import { useLocation } from "react-router-dom";
import styled from "styled-components";
import { getGenericPageId } from "./genericPagePath";
import RenderHtml from "./RenderHtml";
import SubjectMenu from "./SubjectMenu";
import useGenericPage from "./useGenericPage";

type GenericPageProps = {
	readonly title?: string;
};

const GenericPage = ({ title }: GenericPageProps): JSX.Element => {
	const { pathname } = useLocation();
	const { getRootMenuItems, isLoading: isMenuLoading } = useMenu();

	// A nested page's ID comes from the menu, so wait for it.
	const isWaitingForMenu =
		isMenuLoading && pathname.split("/").filter(Boolean).length > 1;
	const query = useGenericPage(
		isWaitingForMenu ? "" : getGenericPageId(pathname, getRootMenuItems()),
	);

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
						isLoading={isWaitingForMenu || query.isLoading}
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
