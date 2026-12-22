import { memo } from "react";

import styled from "styled-components";

type ImageBlockProps = {
	alt?: string;
	src?: string;
	title?: string;
};

const ImageBlock = ({ alt, src, title }: ImageBlockProps) => {
	if (src == null || src.trim() === "") return null;

	return (
		<Section>
			<StyledImg
				alt={alt ?? title ?? ""}
				loading="lazy"
				src={src}
				title={title != null && title !== "" ? title : undefined}
			/>
			{title != null && title !== "" ? <Title>{title}</Title> : null}
		</Section>
	);
};

ImageBlock.displayName = "ImageBlock";
export default memo(ImageBlock);

const Section = styled.figure`
  margin: 0 0 24px;
`;

const Title = styled.figcaption`
  padding: 8px 4px 0;
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-medium-size);
  line-height: var(--md-sys-typescale-body-medium-line-height);
  text-align: center;
`;

const StyledImg = styled.img`
  display: block;
  width: 100%;
  height: auto;
  border-radius: var(--md-sys-shape-corner-medium);
`;
