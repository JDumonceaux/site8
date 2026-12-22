import type { Video } from "@types";
import type { JSX } from "react";
import styled from "styled-components";

/**
Responsive video embed with title
*/
const VideoEmbed = ({
	iframeTitle,
	title,
	videoSrc,
}: Video): JSX.Element | null => (
	<Section>
		<Heading>{title}</Heading>
		<VideoWrapper>
			<StyledIframe
				allow="autoplay; fullscreen; picture-in-picture"
				allowFullScreen={true}
				sandbox="allow-same-origin allow-scripts"
				src={videoSrc}
				title={iframeTitle ?? title}
			/>
		</VideoWrapper>
	</Section>
);

VideoEmbed.displayName = "VideoEmbed";
export default VideoEmbed;

const Section = styled.div`
  margin-bottom: 16px;
`;

const Heading = styled.div`
  padding: 0 0 8px;
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-title-small-size);
  font-weight: var(--md-sys-typescale-title-small-weight);
`;

const VideoWrapper = styled.div`
  position: relative;
  overflow: hidden;
  padding-top: 56.25%; /* 16:9 aspect ratio */
  border-radius: var(--md-sys-shape-corner-medium);
`;

const StyledIframe = styled.iframe`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: 0;
`;
