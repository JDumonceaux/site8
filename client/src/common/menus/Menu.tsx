import { CheckIcon, ChevronRightIcon } from "@common/icons";
import {
	type JSX,
	type KeyboardEvent,
	type ReactNode,
	type RefObject,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import {
	Chevron,
	GroupLabel,
	IconSlot,
	Item,
	ItemText,
	MenuGroup,
	Panel,
	Root,
	Separator,
	SupportingText,
	Trailing,
} from "./MenuLayout";
import type { RenderMenuTrigger } from "./menuTrigger";
import { useOutsidePress } from "./useOutsidePress";

type MenuItemBase = {
	readonly disabled?: boolean;
	readonly id: string;
	readonly label: string;
	readonly leading?: ReactNode;
	readonly supportingText?: string;
	readonly trailing?: ReactNode;
};

export type MenuEntry =
	| (MenuItemBase & {
			readonly href: null | string;
			readonly kind: "link";
			readonly rel?: string;
			readonly target?: string;
	  })
	| (MenuItemBase & {
			readonly items: readonly MenuEntry[];
			readonly kind: "submenu";
	  })
	| (MenuItemBase & {
			readonly kind: "action";
			readonly onSelect: () => void;
			readonly selected?: boolean;
	  })
	| {
			readonly id: string;
			readonly items: readonly MenuEntry[];
			readonly kind: "group";
			readonly label: string;
	  }
	| { readonly id: string; readonly kind: "divider" }
	| { readonly id: string; readonly kind: "gap" };

type MenuProps = {
	readonly align?: "end" | "start";
	readonly color?: "standard" | "vibrant";
	readonly isOpen: boolean;
	readonly items: readonly MenuEntry[];
	readonly label: string;
	readonly onClose: () => void;
	readonly placement?: "bottom" | "top";
	readonly renderTrigger: RenderMenuTrigger;
};

type MenuLevelProps = {
	readonly align?: "end" | "start";
	readonly anchor: RefObject<HTMLElement | null>;
	readonly color: "standard" | "vibrant";
	readonly id: string;
	readonly items: readonly MenuEntry[];
	readonly label: string;
	readonly onCloseAll: (shouldRestoreFocus: boolean) => void;
	readonly onCloseLevel?: () => void;
	readonly placement?: "bottom" | "top";
	readonly submenu?: boolean;
};

const SUBMENU_AREA = "span-self-block-end self-inline-end";
const MENU_AREAS = {
	bottom: {
		end: "self-block-end span-self-inline-start",
		start: "self-block-end span-self-inline-end",
	},
	top: {
		end: "self-block-start span-self-inline-start",
		start: "self-block-start span-self-inline-end",
	},
} as const;
const ITEM_SELECTOR =
	'[role="menuitem"]:not(:disabled), [role="menuitemcheckbox"]:not(:disabled)';

const findSubmenu = (
	items: readonly MenuEntry[],
	id: null | string,
): Extract<MenuEntry, { kind: "submenu" }> | undefined => {
	for (const item of items) {
		if (item.kind === "submenu" && item.id === id) return item;
		if (item.kind !== "group") continue;
		const match = findSubmenu(item.items, id);
		if (match) return match;
	}
	return undefined;
};

const ItemContent = ({
	label,
	leading,
	supportingText,
	trailing,
}: Pick<
	MenuItemBase,
	"label" | "leading" | "supportingText" | "trailing"
>): JSX.Element => (
	<>
		{leading ? <IconSlot aria-hidden="true">{leading}</IconSlot> : null}
		<ItemText>
			<span>{label}</span>
			{supportingText ? (
				<SupportingText>{supportingText}</SupportingText>
			) : null}
		</ItemText>
		{trailing ? <Trailing>{trailing}</Trailing> : null}
	</>
);

type MenuItemProps<TKind extends MenuEntry["kind"]> = {
	readonly color: "standard" | "vibrant";
	readonly item: Extract<MenuEntry, { kind: TKind }>;
	readonly onCloseAll: (shouldRestoreFocus: boolean) => void;
	readonly onFocus: () => void;
};

const MenuLinkItem = ({
	color,
	item,
	onCloseAll,
	onFocus,
}: MenuItemProps<"link">): JSX.Element =>
	item.href === null || item.disabled ? (
		<Item
			$color={color}
			$open={false}
			$selected={false}
			disabled={true}
			role="menuitem"
			type="button"
		>
			<ItemText>
				<span>{item.label}</span>
			</ItemText>
		</Item>
	) : (
		<Item
			$color={color}
			$open={false}
			$selected={false}
			as="a"
			href={item.href}
			onClick={() => {
				onCloseAll(true);
			}}
			onFocus={onFocus}
			onPointerEnter={(event) => {
				if (event.pointerType === "mouse") event.currentTarget.focus();
			}}
			rel={item.rel}
			role="menuitem"
			tabIndex={-1}
			target={item.target}
		>
			<ItemContent
				label={item.label}
				leading={item.leading}
				supportingText={item.supportingText}
				trailing={item.trailing}
			/>
		</Item>
	);

type MenuButtonItemProps = MenuItemProps<"action" | "submenu"> & {
	readonly isOpen: boolean;
	readonly onOpenSubmenu: (itemElement: HTMLButtonElement) => void;
	readonly submenuId: string;
};

const MenuButtonItem = ({
	color,
	isOpen,
	item,
	onCloseAll,
	onFocus,
	onOpenSubmenu,
	submenuId,
}: MenuButtonItemProps): JSX.Element => {
	const isSubmenu = item.kind === "submenu";
	const selected = item.kind === "action" ? item.selected : undefined;

	return (
		<Item
			$color={color}
			$open={isOpen}
			$selected={selected === true}
			aria-checked={selected}
			aria-controls={isOpen ? submenuId : undefined}
			aria-expanded={isSubmenu ? isOpen : undefined}
			aria-haspopup={isSubmenu ? "menu" : undefined}
			disabled={item.disabled}
			onClick={(event) => {
				if (item.kind === "submenu") {
					onOpenSubmenu(event.currentTarget);
				} else {
					item.onSelect();
					onCloseAll(true);
				}
			}}
			onFocus={onFocus}
			onKeyDown={(event) => {
				const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
				if (!isSubmenu || event.key !== (isRtl ? "ArrowLeft" : "ArrowRight")) {
					return;
				}

				event.preventDefault();
				onOpenSubmenu(event.currentTarget);
			}}
			onPointerEnter={(event) => {
				if (event.pointerType !== "mouse" || item.disabled) return;
				event.currentTarget.focus();
				if (isSubmenu) onOpenSubmenu(event.currentTarget);
			}}
			role={selected === undefined ? "menuitem" : "menuitemcheckbox"}
			tabIndex={-1}
			type="button"
		>
			<ItemContent
				label={item.label}
				leading={item.leading}
				supportingText={item.supportingText}
				trailing={item.trailing}
			/>
			{isSubmenu ? (
				<Chevron>
					<ChevronRightIcon isAriaHidden={true} />
				</Chevron>
			) : null}
			{selected ? (
				<IconSlot aria-hidden="true">
					<CheckIcon isAriaHidden={true} />
				</IconSlot>
			) : null}
		</Item>
	);
};

const MenuLevel = ({
	align = "start",
	anchor,
	color,
	id,
	items,
	label,
	onCloseAll,
	onCloseLevel,
	placement = "bottom",
	submenu = false,
}: MenuLevelProps): JSX.Element => {
	const panelRef = useRef<HTMLDivElement>(null);
	const submenuAnchorRef = useRef<HTMLButtonElement>(null);
	const [openId, setOpenId] = useState<null | string>(null);
	const submenuId = useId();
	const activeSubmenu = findSubmenu(items, openId);

	useLayoutEffect(() => {
		const panel = panelRef.current;
		// The root is not attached yet when the menu mounts already open.
		const target = anchor.current ?? panel?.parentElement;
		if (!panel || !target) return undefined;
		panel.showPopover({ source: target });
		return () => {
			if (panel.matches(":popover-open")) panel.hidePopover();
		};
	}, [anchor]);

	useEffect(() => {
		panelRef.current?.querySelector<HTMLElement>(ITEM_SELECTOR)?.focus();
	}, []);

	const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
		if (event.key === "Escape") {
			event.preventDefault();
			event.stopPropagation();
			if (onCloseLevel) onCloseLevel();
			else onCloseAll(true);
			return;
		}
		if (event.key === "Tab") {
			onCloseAll(true);
			return;
		}
		const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
		if (onCloseLevel && event.key === (isRtl ? "ArrowRight" : "ArrowLeft")) {
			event.preventDefault();
			event.stopPropagation();
			onCloseLevel();
			return;
		}
		if (!["ArrowDown", "ArrowUp", "End", "Home"].includes(event.key)) return;
		const controls = Array.from(
			event.currentTarget.querySelectorAll<HTMLElement>(ITEM_SELECTOR),
		);
		if (controls.length === 0) return;
		const current = controls.indexOf(document.activeElement as HTMLElement);
		let next: number;
		switch (event.key) {
			case "ArrowDown": {
				next = (current + 1) % controls.length;
				break;
			}
			case "ArrowUp": {
				next = (current - 1 + controls.length) % controls.length;
				break;
			}
			case "End": {
				next = controls.length - 1;
				break;
			}
			default: {
				next = 0;
			}
		}
		event.preventDefault();
		controls[next]?.focus();
	};

	const renderItems = (entries: readonly MenuEntry[]): ReactNode =>
		entries.map((item) => {
			if (item.kind === "group") {
				return (
					<MenuGroup aria-label={item.label} key={item.id}>
						<GroupLabel>{item.label}</GroupLabel>
						{renderItems(item.items)}
					</MenuGroup>
				);
			}
			if (item.kind === "link") {
				return (
					<MenuLinkItem
						color={color}
						item={item}
						key={item.id}
						onCloseAll={onCloseAll}
						onFocus={() => {
							setOpenId(null);
						}}
					/>
				);
			}
			if (item.kind === "divider" || item.kind === "gap") {
				return <Separator $gap={item.kind === "gap"} key={item.id} />;
			}
			const isOpen = item.kind === "submenu" && openId === item.id;
			return (
				<MenuButtonItem
					color={color}
					isOpen={isOpen}
					item={item}
					key={item.id}
					onCloseAll={onCloseAll}
					onFocus={() => {
						if (!isOpen) setOpenId(null);
					}}
					onOpenSubmenu={(itemElement) => {
						submenuAnchorRef.current = itemElement;
						setOpenId(item.id);
					}}
					submenuId={submenuId}
				/>
			);
		});

	return (
		<>
			<Panel
				$area={submenu ? SUBMENU_AREA : MENU_AREAS[placement][align]}
				$color={color}
				$hasSubmenu={openId !== null}
				$isSubmenu={submenu}
				aria-label={label}
				aria-orientation="vertical"
				id={id}
				onKeyDown={handleKeyDown}
				popover="manual"
				ref={panelRef}
				role="menu"
			>
				{renderItems(items)}
			</Panel>
			{activeSubmenu?.kind === "submenu" ? (
				<MenuLevel
					anchor={submenuAnchorRef}
					color={color}
					id={submenuId}
					items={activeSubmenu.items}
					// A new submenu needs a new anchor.
					key={activeSubmenu.id}
					label={activeSubmenu.label}
					onCloseAll={onCloseAll}
					onCloseLevel={() => {
						setOpenId(null);
						submenuAnchorRef.current?.focus();
					}}
					submenu={true}
				/>
			) : null}
		</>
	);
};

const Menu = ({
	align,
	color = "standard",
	isOpen,
	items,
	label,
	onClose,
	placement,
	renderTrigger,
}: MenuProps): JSX.Element => {
	const rootRef = useRef<HTMLSpanElement>(null);
	const id = useId();
	useOutsidePress(rootRef, isOpen, onClose);
	const close = (shouldRestoreFocus: boolean): void => {
		onClose();
		if (shouldRestoreFocus)
			rootRef.current
				?.querySelector<HTMLElement>(
					'button, a[href], [tabindex]:not([tabindex="-1"])',
				)
				?.focus();
	};
	return (
		<Root ref={rootRef}>
			{renderTrigger({
				"aria-controls": isOpen ? id : undefined,
				"aria-expanded": isOpen,
				"aria-haspopup": "menu",
			})}
			{isOpen ? (
				<MenuLevel
					align={align}
					anchor={rootRef}
					color={color}
					id={id}
					items={items}
					label={label}
					onCloseAll={close}
					placement={placement}
				/>
			) : null}
		</Root>
	);
};

export default Menu;
