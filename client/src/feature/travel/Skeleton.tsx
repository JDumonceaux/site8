import SkeletonBlock from "@common/fallback/skeletonBlock";
import type { JSX } from "react";
import styled from "styled-components";

/**
 * Skeleton loading component for Items
 * Displays placeholder cards while travel data is loading
 */
const CARD_KEYS = ["card-1", "card-2", "card-3"];

const Skeleton = (): JSX.Element => {
	return (
		<>
			{CARD_KEYS.map((cardKey) => (
				<SkeletonCard key={cardKey}>
					<SkeletonCardContent>
						<SkeletonTextContent>
							<SkeletonHeading />
							<SkeletonLocation />
							<SkeletonParagraph />
							<SkeletonParagraph width="80%" />
							<SkeletonTags>
								<SkeletonTag />
								<SkeletonTag />
								<SkeletonTag />
							</SkeletonTags>
						</SkeletonTextContent>
						<SkeletonImagePlaceholder />
					</SkeletonCardContent>
				</SkeletonCard>
			))}
		</>
	);
};

Skeleton.displayName = "Skeleton";

export default Skeleton;

const SkeletonCard = styled.div`
  margin-bottom: 1.5rem;
  padding: 1rem;
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-medium);
  background-color: var(--md-sys-color-surface-container-low);
`;

const SkeletonCardContent = styled.div`
  display: flex;
  gap: 1rem;
  align-items: flex-start;
`;

const SkeletonTextContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const SkeletonImagePlaceholder = styled(SkeletonBlock)`
  width: 200px;
  height: 150px;
  flex-shrink: 0;
  border-radius: var(--md-sys-shape-corner-extra-small);
`;

const SkeletonHeading = styled(SkeletonBlock)`
  height: 1.5rem;
  width: 60%;
  margin-bottom: 0.5rem;
`;

const SkeletonLocation = styled(SkeletonBlock)`
  height: 1rem;
  width: 40%;
  margin-bottom: 0.75rem;
`;

const SkeletonParagraph = styled(SkeletonBlock)<{ width?: string }>`
  height: 1rem;
  width: ${(props) => props.width ?? "100%"};
  margin-bottom: 0.5rem;
`;

const SkeletonTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
`;

const SkeletonTag = styled(SkeletonBlock)`
  height: 1.5rem;
  width: 4rem;
`;
