import IconButton from "@common/button/icon-button/IconButton";
import { FavoriteIcon } from "@common/icons";
import type { JSX } from "react";

type FavoriteButtonProperties = {
	readonly disabled?: boolean;
	readonly favoriteTitle?: string;
	readonly isFavorite: boolean;
	readonly itemLabel: string;
	readonly notFavoriteTitle?: string;
	readonly onToggle: () => void;
};

const FavoriteButton = ({
	disabled = false,
	favoriteTitle = "Favorited",
	isFavorite,
	itemLabel,
	notFavoriteTitle = "Not favorited",
	onToggle,
}: FavoriteButtonProperties): JSX.Element => {
	const actionLabel = isFavorite ? "Unfavorite" : "Favorite";
	const title = isFavorite ? favoriteTitle : notFavoriteTitle;

	return (
		<IconButton
			aria-label={`${actionLabel} ${itemLabel}`}
			disabled={disabled}
			onClick={onToggle}
			title={title}
		>
			<FavoriteIcon isAriaHidden={true} isFilled={isFavorite} />
		</IconButton>
	);
};

export default FavoriteButton;
