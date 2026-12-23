import SkeletonBlock from "@common/fallback/skeletonBlock";
import type { JSX } from "react";
import styled from "styled-components";

const SECTION_KEYS = ["section-1", "section-2", "section-3"];
const GROUP_KEYS = ["group-1", "group-2", "group-3", "group-4"];

const SectionsGroupsSkeleton = (): JSX.Element => {
	return (
		<Container>
			<SkeletonTitle />
			<List>
				{SECTION_KEYS.map((sectionKey) => (
					<SectionItem key={sectionKey}>
						<SkeletonSectionName />
						<GroupList>
							{GROUP_KEYS.map((groupKey) => (
								<SkeletonGroupItem key={groupKey}>
									<SkeletonGroupName />
									<SkeletonItemCount />
								</SkeletonGroupItem>
							))}
						</GroupList>
					</SectionItem>
				))}
			</List>
		</Container>
	);
};

export default SectionsGroupsSkeleton;

const Container = styled.div`
  padding: 16px;
  border-radius: var(--md-sys-shape-corner-large);
  background: var(--md-sys-color-surface-container-low);
`;

const SkeletonTitle = styled(SkeletonBlock)`
  height: 1rem;
  width: 8rem;
  margin-bottom: 0.5rem;
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const SectionItem = styled.li`
  margin-bottom: 0.75rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const SkeletonSectionName = styled(SkeletonBlock)`
  height: 0.875rem;
  width: 6rem;
  margin-bottom: 0.25rem;
`;

const GroupList = styled.ul`
  list-style: none;
  margin: 0;
  padding-left: 0.75rem;
`;

const SkeletonGroupItem = styled.li`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.125rem 0.375rem;
  margin: 0.0625rem 0;
`;

const SkeletonGroupName = styled(SkeletonBlock)`
  flex: 1;
  height: 0.75rem;
  width: 4rem;
`;

const SkeletonItemCount = styled(SkeletonBlock)`
  height: 0.625rem;
  width: 1.5rem;
`;
