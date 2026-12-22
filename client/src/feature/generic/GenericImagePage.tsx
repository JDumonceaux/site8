import DataState from "@common/data-state/DataState";
import Fallback from "@common/fallback/Fallback";
import Layout from "@common/layout/Layout";
import WithSideMenu from "@common/layout/WithSideMenu";
import Meta from "@common/meta/Meta";
import SubjectMenu from "@feature/generic/SubjectMenu";
import type { Image } from "@types";
import { type JSX, Suspense, useDeferredValue } from "react";
import styled from "styled-components";

const GenericImagePage = (): JSX.Element => {
	// TODO: Replace with actual data fetching hook
	const data: Image[] = [];
	const isError = false;
	const isLoading = false;

	const deferredData = useDeferredValue(data);

	const pageTitle = "Images";

	return (
		<>
			<Meta title={pageTitle} />
			<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
				<WithSideMenu menu={<SubjectMenu />}>
					<DataState isError={isError} isLoading={isLoading}>
						<Layout.PageHeader title={pageTitle} />
						<Suspense fallback={<Fallback numberOfLines={4} />}>
							<Grid>
								{deferredData.map((item) => (
									<figure key={item.id}>
										<StyledImage alt={item.alt} src={item.src} />
										<figcaption>{item.title}</figcaption>
									</figure>
								))}
							</Grid>
						</Suspense>
					</DataState>
				</WithSideMenu>
			</Layout.Main>
		</>
	);
};

export default GenericImagePage;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;

  figure {
    margin: 0;
  }

  figcaption {
    margin-top: 4px;
    color: var(--md-sys-color-on-surface-variant);
    font-size: var(--md-sys-typescale-body-medium-size);
  }
`;

const StyledImage = styled.img`
  width: 100%;
  aspect-ratio: 1;
  border-radius: var(--md-sys-shape-corner-medium);
  object-fit: cover;
`;
