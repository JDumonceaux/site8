// eslint.config.performance.mjs
import pluginReactPerf from "eslint-plugin-react-perf";

const config = {
	name: "Site8-performance",
	plugins: {
		"react-perf": pluginReactPerf,
	},
	rules: {
		// Disabled for the React Router element={<Page />} prop pattern
		"react-perf/jsx-no-jsx-as-prop": "off",
		"react-perf/jsx-no-new-array-as-prop": "off", // Disabled - inline arrays are fine without measured perf issues
		"react-perf/jsx-no-new-function-as-prop": "off", // Disabled - useCallback is preferred but not always necessary
		"react-perf/jsx-no-new-object-as-prop": "off", // Disabled - inline objects are fine without measured perf issues
	},
};

export default config;
