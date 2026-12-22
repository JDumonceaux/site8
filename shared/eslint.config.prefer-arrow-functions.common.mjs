export const commonPreferArrowFunctionRules = {
	"prefer-arrow-functions/prefer-arrow-functions": [
		"warn",
		{
			allowNamedFunctions: false,
			classPropertiesAllowed: false,
			disallowPrototype: false,
			returnStyle: "unchanged",
			singleReturnOnly: false,
		},
	],
};
