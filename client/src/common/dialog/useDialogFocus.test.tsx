import Input from "@common/input/Input";
import Menu from "@common/menus/Menu";
import type { RenderMenuTrigger } from "@common/menus/menuTrigger";
import PopoverPanel from "@common/menus/PopoverPanel";
import SideSheet from "@common/side-sheet/SideSheet";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ReactNode, useState } from "react";
import Dialog from "./Dialog";

afterEach(cleanup);

const renderTrigger: RenderMenuTrigger = (triggerProps) => (
	<button type="button" {...triggerProps}>
		Open
	</button>
);

const PopoverPanelHost = () => {
	const [isOpen, setIsOpen] = useState(true);
	return (
		<PopoverPanel
			isOpen={isOpen}
			label="Actions"
			onClose={() => setIsOpen(false)}
			renderTrigger={renderTrigger}
		>
			<button role="menuitem" type="button">
				One
			</button>
		</PopoverPanel>
	);
};

const MenuHost = () => {
	const [isOpen, setIsOpen] = useState(true);
	return (
		<Menu
			isOpen={isOpen}
			items={[{ id: "a", kind: "action", label: "One", onSelect: vi.fn() }]}
			label="Actions"
			onClose={() => setIsOpen(false)}
			renderTrigger={renderTrigger}
		/>
	);
};

const renderDialog = (children: ReactNode) => {
	const onOpenChange = vi.fn();
	render(
		<Dialog isOpen={true} label="Edit" onOpenChange={onOpenChange}>
			{children}
		</Dialog>,
	);
	return onOpenChange;
};

it("starts in a required field rather than on its marker", async () => {
	renderDialog(<Input.Text isRequired={true} label="Name" />);
	await waitFor(() => {
		expect(screen.getByRole("textbox")).toHaveFocus();
	});
	expect(screen.queryByRole("tooltip")).toBeNull();
});

it("closes an open suggestion list before its dialog on Escape", async () => {
	const onOpenChange = renderDialog(
		<Input.Text
			dataList={{ data: [{ key: 1, value: "Alpha" }], id: "names" }}
			label="Name"
		/>,
	);
	await userEvent.click(screen.getByRole("combobox"));
	expect(screen.getByRole("listbox")).toBeInTheDocument();

	await userEvent.keyboard("{Escape}");
	expect(screen.queryByRole("listbox")).toBeNull();
	expect(onOpenChange).not.toHaveBeenCalled();

	await userEvent.keyboard("{Escape}");
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

it.each([
	["PopoverPanel", <PopoverPanelHost key="popover" />],
	["Menu", <MenuHost key="menu" />],
])("closes an open %s before its dialog on Escape", async (_name, menu) => {
	const onOpenChange = renderDialog(menu);
	screen.getByRole("menuitem").focus();

	await userEvent.keyboard("{Escape}");
	expect(screen.queryByRole("menu")).toBeNull();
	expect(onOpenChange).not.toHaveBeenCalled();

	await userEvent.keyboard("{Escape}");
	expect(onOpenChange).toHaveBeenCalledWith(false);
});

it("closes a side sheet on Escape from an expanded section button", async () => {
	const onClose = vi.fn();
	render(
		<SideSheet isOpen={true} onApply={vi.fn()} onClose={onClose}>
			<button aria-expanded={true} type="button">
				Section
			</button>
		</SideSheet>,
	);
	screen.getByRole("button", { name: "Section" }).focus();
	await userEvent.keyboard("{Escape}");
	expect(onClose).toHaveBeenCalled();
});
