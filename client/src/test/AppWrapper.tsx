import ReduxProvider from "@providers/ReduxProvider";
import type { JSX, ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { QueryWrapper } from "./QueryWrapper";

/**
Everything a page or page hook needs from the app: queries, the store (for the
snackbar) and a router. Pass it as render's wrapper.
*/
export const AppWrapper = ({
	children,
}: {
	readonly children: ReactNode;
}): JSX.Element => (
	<ReduxProvider>
		<QueryWrapper>
			<MemoryRouter>{children}</MemoryRouter>
		</QueryWrapper>
	</ReduxProvider>
);
