import IconButton from "@common/button/icon-button/IconButton";
import Card from "@common/card/Card";
import { EditIcon } from "@common/icons";
import TextLink from "@common/text-link/TextLink";
import { Paragraph } from "@common/typography/Typography";
import type { Place, Places } from "@site8/shared";
import { type JSX, memo } from "react";
import styled from "styled-components";

type ItemsProps = {
	readonly data?: null | Places;
	readonly onEdit?: (item: Place) => void;
};

/**
Lists travel destinations as cards.
*/
const Items = memo(({ data, onEdit }: ItemsProps): JSX.Element | null => {
	if (!data) {
		return null;
	}

	return (
		<List>
			{data.items?.map((item) => (
				<Card as="article" key={item.id}>
					<Body>
						<Header>
							<Title>{item.name}</Title>
							{onEdit ? (
								<IconButton
									aria-label={`Edit ${item.name}`}
									onClick={() => {
										onEdit(item);
									}}
								>
									<EditIcon />
								</IconButton>
							) : null}
						</Header>
						<Columns>
							<Text>
								{item.city || item.country ? (
									<Location>
										{item.city}
										{item.city && item.country ? " • " : null}
										{item.country}
									</Location>
								) : null}
								{item.description ? (
									<Paragraph>{item.description}</Paragraph>
								) : null}
								{item.address ? <Address>{item.address}</Address> : null}
								{item.urls && item.urls.length > 0 ? (
									<Urls>
										{item.urls.map((urlItem) => (
											<li
												key={`${urlItem.role ?? urlItem.type}-${urlItem.url}`}
											>
												{urlItem.role ?? urlItem.type}
												{urlItem.name ? ": " : " "}
												<TextLink
													href={urlItem.url}
													target="_blank"
													text={
														urlItem.name === undefined || urlItem.name === ""
															? urlItem.url
															: urlItem.name
													}
												/>
											</li>
										))}
									</Urls>
								) : null}
								{item.tags && item.tags.length > 0 ? (
									<Tags aria-label="Tags">
										{item.tags.map((tag) => (
											<Tag key={tag}>{tag}</Tag>
										))}
									</Tags>
								) : null}
							</Text>
							{Array.isArray(item.images) && item.images.length > 0 ? (
								<Images>
									{item.images.map((image) =>
										// src comes from images.json; skip an image the server could not resolve.
										image.src ? (
											<Image
												alt={image.alt ?? image.description ?? item.name}
												key={image.id}
												loading="lazy"
												src={image.src}
												title={image.title ?? ""}
											/>
										) : null,
									)}
								</Images>
							) : null}
						</Columns>
					</Body>
				</Card>
			))}
		</List>
	);
});

Items.displayName = "Items";

export default Items;

const List = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;
`;

const Body = styled.div`
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 16px;
`;

const Header = styled.div`
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 16px;
`;

const Title = styled.h3`
	flex: 1;
	min-width: 0;
	color: var(--md-sys-color-on-surface);
	font-size: var(--md-sys-typescale-title-large-size);
	font-weight: var(--md-sys-typescale-title-large-weight);
	line-height: var(--md-sys-typescale-title-large-line-height);
	overflow-wrap: anywhere;
`;

const Columns = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;

	@media screen and (min-width: 600px) {
		flex-direction: row;
		align-items: flex-start;
	}
`;

const Text = styled.div`
	flex: 1;
	min-width: 0;
`;

const Location = styled.div`
	margin-bottom: 8px;
	color: var(--md-sys-color-on-surface-variant);
	font-size: var(--md-sys-typescale-body-medium-size);
	line-height: var(--md-sys-typescale-body-medium-line-height);
`;

const Address = styled.div`
	margin-bottom: 8px;
	color: var(--md-sys-color-on-surface-variant);
	font-size: var(--md-sys-typescale-body-small-size);
	line-height: var(--md-sys-typescale-body-small-line-height);
`;

const Urls = styled.ul`
	display: flex;
	flex-direction: column;
	gap: 4px;
	margin: 0 0 12px;
	padding: 0;
	list-style: none;
	font-size: var(--md-sys-typescale-body-medium-size);
	line-height: var(--md-sys-typescale-body-medium-line-height);
`;

const Tags = styled.ul`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
	margin: 12px 0 0;
	padding: 0;
	list-style: none;
`;

const Tag = styled.li`
	padding: 4px 12px;
	border: 1px solid var(--md-sys-color-outline-variant);
	border-radius: var(--md-sys-shape-corner-small);
	color: var(--md-sys-color-on-surface-variant);
	font-size: var(--md-sys-typescale-label-large-size);
	font-weight: var(--md-sys-typescale-label-large-weight);
	line-height: var(--md-sys-typescale-label-large-line-height);
`;

const Images = styled.div`
	display: flex;
	flex-direction: column;
	flex-shrink: 0;
	gap: 8px;
`;

const Image = styled.img`
	width: 200px;
	max-width: 100%;
	height: 150px;
	border: 1px solid var(--md-sys-color-outline-variant);
	border-radius: var(--md-sys-shape-corner-medium);
	object-fit: cover;
`;
