import SkeletonBlock from "@common/fallback/skeletonBlock";
import type { JSX } from "react";
import styled from "styled-components";

/**
 * Loading skeleton component for TravelMenu
 * Displays animated placeholder content while menu data is being fetched
 */
const TravelMenuSkeleton = (): JSX.Element => {
	return (
		<StyledSkeletonContainer>
			<StyledTitle />
			{/* Country level items (3) */}
			<StyledCountryItem />
			<StyledCountryItem />
			<StyledCountryItem />
			{/* Show one expanded section with cities */}
			<StyledCountryItem />
			<StyledCityItem />
			<StyledCityItem />
			<StyledCountryItem />
			<StyledCountryItem />
		</StyledSkeletonContainer>
	);
};

TravelMenuSkeleton.displayName = "TravelMenuSkeleton";
export default TravelMenuSkeleton;

const StyledSkeletonContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.5rem 0;
`;

const StyledTitle = styled(SkeletonBlock)`
  height: 2rem;
  width: 80%;
  margin-bottom: 1rem;
`;

const StyledCountryItem = styled(SkeletonBlock)`
  width: 90%;
  margin-left: 0.5rem;
`;

const StyledCityItem = styled(SkeletonBlock)`
  width: 75%;
  margin-left: 2rem;
  height: 1.25rem;
`;
