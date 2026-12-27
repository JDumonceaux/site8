/**
Marks a drag that started on an image card.
*/
export const IMAGE_DRAG_TYPE = "application/x-site8-image";

/**
False for anything else that can be dropped, such as a file from the desktop.
*/
export const isImageDrag = (dataTransfer: DataTransfer): boolean =>
	dataTransfer.types.includes(IMAGE_DRAG_TYPE);
