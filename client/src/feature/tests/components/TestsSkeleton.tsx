import SkeletonBlock from "@common/fallback/skeletonBlock";

import { TestsContainer } from "@feature/tests/testsPage.styles";
import type { JSX } from "react";
import styled from "styled-components";

const SECTION_KEYS = ["section-1", "section-2"];
const ITEM_KEYS = ["item-1", "item-2", "item-3"];

const TestsSkeleton = (): JSX.Element => {
	return (
		<TestsContainer>
			{SECTION_KEYS.map((sectionKey) => (
				<SkeletonSection key={sectionKey}>
					<SkeletonTitle />
					<SkeletonParagraph width="50%" />
					<SkeletonGroup>
						<SkeletonGroupTitle />
						<SkeletonTags>
							<SkeletonTag />
							<SkeletonTag />
							<SkeletonTag />
						</SkeletonTags>
						<SkeletonList>
							{ITEM_KEYS.map((itemKey) => (
								<SkeletonItem key={itemKey}>
									<SkeletonLine width="70%" />
									<SkeletonLine width="90%" />
								</SkeletonItem>
							))}
						</SkeletonList>
					</SkeletonGroup>
				</SkeletonSection>
			))}
		</TestsContainer>
	);
};

export default TestsSkeleton;

const SkeletonSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const SkeletonTitle = styled(SkeletonBlock)`
  height: 1.5rem;
  width: 40%;
`;

const SkeletonParagraph = styled(SkeletonBlock)<{ width?: string }>`
  height: 1rem;
  width: ${(props) => props.width ?? "100%"};
`;

const SkeletonGroup = styled.div`
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-large);
  background: var(--md-sys-color-surface-container-low);
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const SkeletonGroupTitle = styled(SkeletonBlock)`
  height: 1.25rem;
  width: 45%;
`;

const SkeletonTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const SkeletonTag = styled(SkeletonBlock)`
  height: 1.25rem;
  width: 3.5rem;
`;

const SkeletonList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const SkeletonItem = styled.div`
  border: 1px solid var(--md-sys-color-outline-variant);
  border-radius: var(--md-sys-shape-corner-medium);
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const SkeletonLine = styled(SkeletonBlock)<{ width?: string }>`
  height: 0.9rem;
  width: ${(props) => props.width ?? "100%"};
`;
