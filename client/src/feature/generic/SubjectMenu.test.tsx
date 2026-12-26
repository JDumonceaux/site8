import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryWrapper } from "../../test/QueryWrapper";
import SubjectMenu from "./SubjectMenu";

const items = [
	{
		id: 1,
		label: "",
		title: "Code Snippets",
		type: "root",
		url: "/code-snippets",
	},
	{ id: 2, label: "", title: "Python", type: "root", url: "/python" },
];

describe("SubjectMenu", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	test("shows only the current topic when its title has a space", async () => {
		vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
			Response.json({ items }),
		);
		render(
			<MemoryRouter initialEntries={["/code-snippets/centering"]}>
				<SubjectMenu />
			</MemoryRouter>,
			{ wrapper: QueryWrapper },
		);

		await expect(screen.findByText("Code Snippets")).resolves.toBeVisible();
		expect(screen.queryByText("Python")).toBeNull();
	});
});
