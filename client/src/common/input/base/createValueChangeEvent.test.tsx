import Input from "@common/input/Input";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";

const CurrentTargetField = () => {
	const [value, setValue] = useState("Belfast");
	return (
		<Input.Text
			isClearable={true}
			label="Place"
			onChange={(event) => setValue(event.currentTarget.value)}
			value={value}
		/>
	);
};

it("clears a field whose handler reads currentTarget", async () => {
	render(<CurrentTargetField />);
	await userEvent.click(screen.getByRole("button", { name: "clear contents" }));
	expect(screen.getByRole("textbox")).toHaveValue("");
});
