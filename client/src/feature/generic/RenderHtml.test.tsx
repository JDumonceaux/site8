import { cleanup, render, screen } from "@testing-library/react";
import { AppWrapper } from "../../test/AppWrapper";
import RenderHtml from "./RenderHtml";

describe("RenderHtml", () => {
	afterEach(cleanup);

	test.each(["embed", "iframe", "object", "script", "style"])(
		"removes %s and keeps the text around it",
		(tag) => {
			const { container } = render(
				<RenderHtml
					text={`<p>Before</p><${tag} src="about:blank"></${tag}><p>After</p>`}
				/>,
			);

			expect(container.querySelector(tag)).toBeNull();
			expect(container).toHaveTextContent("BeforeAfter");
		},
	);

	test("removes a blocked tag inside a code block or link", () => {
		const { container } = render(
			<RenderHtml text='<pre>a<iframe src="about:blank"></iframe></pre><a href="/x">b<iframe src="about:blank"></iframe></a>' />,
			{ wrapper: AppWrapper },
		);

		expect(container.querySelector("iframe")).toBeNull();
	});

	test("gives each code block its own copy button, without repeated ids", () => {
		const { container } = render(
			<RenderHtml text="<pre>one</pre><pre>two</pre>" />,
			{ wrapper: AppWrapper },
		);

		expect(
			screen.getAllByRole("button", { name: "Copy code to clipboard" }),
		).toHaveLength(2);
		expect(container.querySelector("[id]")).toBeNull();
	});

	test("keeps a YouTube video, in a sandbox", () => {
		render(
			<RenderHtml text='<iframe src="https://www.youtube.com/embed/abc?si=1" title="Talk" onload="alert(1)"></iframe>' />,
		);

		const video = screen.getByTitle("Talk");

		expect(video).toHaveAttribute(
			"src",
			"https://www.youtube.com/embed/abc?si=1",
		);
		expect(video).toHaveAttribute("sandbox");
		expect(video).not.toHaveAttribute("onload");
	});

	test.each([
		"https://www.youtube.com.example.com/embed/abc",
		"https://www.youtube.com/redirect?q=x",
		"//www.youtube.com/embed/abc",
		"data:text/html,x",
	])("removes a frame from %s", (source) => {
		const { container } = render(
			<RenderHtml text={`<iframe src="${source}"></iframe>`} />,
		);

		expect(container.querySelector("iframe")).toBeNull();
	});
});
