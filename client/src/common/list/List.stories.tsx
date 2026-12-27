import FavoriteButton from "@common/button/favorite/FavoriteButton";
import { arrayMove } from "@dnd-kit/sortable";
import type { Meta, StoryObj } from "@storybook/react";
import { type ComponentProps, type JSX, useState } from "react";
import List from "./List";

type StoryItem = {
	readonly id: string;
	readonly name: string;
};

const places: readonly StoryItem[] = [
	{ id: "1", name: "Isabella County, Michigan" },
	{ id: "2", name: "Toronto, Ontario" },
	{ id: "3", name: "Edinburgh, Scotland" },
];

const FavoriteAction = ({
	item,
}: {
	readonly item: StoryItem;
}): JSX.Element => {
	const [isFavorite, setIsFavorite] = useState(false);
	return (
		<FavoriteButton
			isFavorite={isFavorite}
			itemLabel={item.name}
			onToggle={() => setIsFavorite((current) => !current)}
		/>
	);
};

const RenderStory = (
	args: ComponentProps<typeof List<StoryItem>>,
): JSX.Element => {
	const [items, setItems] = useState(args.items);
	const [previousItems, setPreviousItems] = useState(args.items);
	const [selectedKey, setSelectedKey] = useState(args.selectedItemKey);
	const [previousKey, setPreviousKey] = useState(args.selectedItemKey);

	if (previousItems !== args.items) {
		setPreviousItems(args.items);
		setItems(args.items);
	}
	if (previousKey !== args.selectedItemKey) {
		setPreviousKey(args.selectedItemKey);
		setSelectedKey(args.selectedItemKey);
	}

	return (
		<div style={{ maxWidth: 480 }}>
			<List
				{...args}
				items={items}
				onSelect={(item) => {
					setSelectedKey(item.id);
					args.onSelect(item);
				}}
				selectedItemKey={selectedKey}
				sortableOptions={{
					...args.sortableOptions,
					onDragEnd: (event) => {
						const from = items.findIndex((item) => item.id === event.active.id);
						const to = items.findIndex((item) => item.id === event.over?.id);
						if (from !== -1 && to !== -1 && from !== to) {
							setItems(arrayMove([...items], from, to));
						}
						args.sortableOptions?.onDragEnd?.(event);
					},
				}}
			/>
		</div>
	);
};

const meta = {
	args: {
		emptyMessage: "No places found",
		getItemKey: (item) => item.id,
		items: places,
		label: "Places",
		onSelect: () => {},
		renderItem: (item) => <span>{item.name}</span>,
		selectedItemKey: "2",
	},
	argTypes: {
		endAdornment: { control: false },
		getItemKey: { control: false },
		isSortable: { control: "boolean" },
		items: { control: "object" },
		label: { control: "text" },
		onSelect: { control: false },
		renderItem: { control: false },
		selectedItemKey: { control: "text" },
		sortableOptions: { control: false },
	},
	component: List<StoryItem>,
	render: RenderStory,
	title: "@common/List",
} satisfies Meta<typeof List<StoryItem>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Empty: Story = {
	args: { items: [], selectedItemKey: null },
};

export const WithFavorites: Story = {
	args: { endAdornment: (item) => <FavoriteAction item={item} /> },
};

export const Compact: Story = {
	args: {
		compact: true,
		endAdornment: (item) => <FavoriteAction item={item} />,
	},
};

export const Sortable: Story = {
	args: { isSortable: true },
};
