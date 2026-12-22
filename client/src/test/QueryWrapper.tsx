import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type JSX, type ReactNode, useState } from "react";

/**
A fresh query client for each render, for components that load data, such as
the app bar's database name. Pass it as render's wrapper.
*/
export const QueryWrapper = ({
	children,
}: {
	readonly children: ReactNode;
}): JSX.Element => {
	const [client] = useState(
		() => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
	);
	return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};
