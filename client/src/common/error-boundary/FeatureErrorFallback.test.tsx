import { render, screen } from "@testing-library/react";
import { getContrast } from "../../test/displayModes";
import FeatureErrorFallback from "./FeatureErrorFallback";
import "../../styles/reset.css";
import "../../styles/theme.css";
import "../../styles/main.css";

const TRANSPARENT = "rgba(0, 0, 0, 0)";

describe("FeatureErrorFallback", () => {
	test("shows a Retry button with a visible background and readable text", () => {
		expect.assertions(2);

		render(
			<FeatureErrorFallback
				error={new Error("Boom")}
				resetErrorBoundary={() => {}}
			/>,
		);
		const style = getComputedStyle(
			screen.getByRole("button", { name: "Try again" }),
		);

		expect(style.backgroundColor).not.toBe(TRANSPARENT);
		expect(
			getContrast(style.color, style.backgroundColor),
		).toBeGreaterThanOrEqual(4.5);
	});
});
