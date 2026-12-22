import AppInitializer from "@app/app-initializer/AppInitializer";
import Layout from "@common/layout/Layout";
import BaseLayout from "@feature/layouts/base-layout/BaseLayout";
import { type JSX, memo } from "react";

type UnifiedLayoutProps = {
	/**
	Whether to display the avatar in the app bar
	*/
	readonly hasAvatar?: boolean;
	/**
	Whether to display the app shell (app bar, navigation rail and drawer)
	*/
	readonly hasHeader?: boolean;
	/**
	Whether to include the app initializer
	*/
	readonly hasInitializer?: boolean;
};

/**
 * Route layout. With a header it renders the Material 3 app shell
 * (`@common/layout/Layout`); without one, a bare layout for full-page screens
 * such as the home page.
 *
 * @example
 * // Home layout (initializer only)
 * <UnifiedLayout hasInitializer />
 *
 * @example
 * // Content layout (app shell with avatar)
 * <UnifiedLayout hasInitializer hasHeader hasAvatar />
 */
const UnifiedLayout = ({
	hasAvatar = false,
	hasHeader = false,
	hasInitializer = false,
}: UnifiedLayoutProps): JSX.Element => {
	const initializer = hasInitializer ? <AppInitializer /> : undefined;

	if (!hasHeader) {
		return <BaseLayout initializer={initializer} />;
	}

	return (
		<>
			{initializer}
			<Layout hasAvatar={hasAvatar} />
		</>
	);
};

export default memo(UnifiedLayout);
