// This rule doesn't apply here, but ESLint is not able to detect that.

import type { JSX } from "react";

import { buildMetaTags, type MetaProps as MetaProperties } from "./MetaTags";

/**
 * Renders all specified meta and link tags in head.
 */
const Meta = (properties: MetaProperties): JSX.Element => {
	const tags = buildMetaTags(properties);
	return <>{tags}</>;
};
export default Meta;
