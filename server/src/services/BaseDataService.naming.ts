export const deriveServiceName = (
	filePath: string,
	className: string,
	explicitServiceName?: string,
): string => {
	if (explicitServiceName) {
		return explicitServiceName;
	}

	if (className && className !== "Object") {
		return className;
	}

	const pathParts = filePath.split(/[/\\]/u);
	const fileName = pathParts.at(-1) ?? "DataService";
	return fileName.replace(/\.json$/u, "");
};
