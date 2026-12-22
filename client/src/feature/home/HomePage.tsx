import Layout from "@common/layout/Layout";
import Meta from "@common/meta/Meta";
import { APP_NAME } from "@lib/utils/constants";
import type { JSX } from "react";
import HomeScreen5 from "./HomeScreen5";

const HomePage = (): JSX.Element => {
	const title = `${APP_NAME}: Home`;

	return (
		<>
			<Meta title={title} />
			<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
				<HomeScreen5 />
			</Layout.Main>
		</>
	);
};

export default HomePage;
