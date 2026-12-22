import HomeMenu from "@feature/home/HomeMenu";
import type { JSX } from "react";
import styled from "styled-components";
import CircleAnimation from "./animations/CircleAnimation";
import CircleMenuAnimation from "./animations/CircleMenuAnimation";
import TitleAnimation from "./animations/TitleAnimation";

export const HomeScreen5 = (): JSX.Element | null => (
	<>
		<Hero>
			<TitleAnimation />
			<CircleMenuAnimation />
			<CircleAnimation />
		</Hero>
		<HomeMenu />
	</>
);

HomeScreen5.displayName = "HomeScreen5";
export default HomeScreen5;

const Hero = styled.div`
	height: 100vh;
`;
