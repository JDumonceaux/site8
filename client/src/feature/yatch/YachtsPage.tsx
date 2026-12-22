import Layout from "@common/layout/Layout";
import WithSideMenu from "@common/layout/WithSideMenu";
import Meta from "@common/meta/Meta";
import TextLink from "@common/text-link/TextLink";
import { Paragraph, SectionHeading } from "@common/typography/Typography";
import SubjectMenu from "@feature/generic/SubjectMenu";
import type { Video } from "@types";
import type { JSX } from "react";
import styled from "styled-components";
import ImageBlock from "./ImageBlock";
import VideoEmbed from "./VideoEmbed";

const PAGE_TITLE = "Yachts";

// Static data moved outside component to avoid re-allocation each render
const IMAGES = [
	{
		alt: "Nature Design 1",
		id: 1,
		src: "/images/yachts/sinot-nature-1.jpg.webp",
		title: "Nature Design",
	},
	{
		alt: "Nature Design 2",
		id: 2,
		src: "/images/yachts/sinot-nature-2.jpg.webp",
		title: "Nature Design",
	},
	{
		alt: "Nature - Observation Lounge",
		id: 3,
		src: "/images/yachts/sinot-nature-5.png",
		title: "Nature Design - Observation Lounge with floor to ceiling windows",
	},
	{
		alt: "Nature Design - Expansive Decks",
		id: 4,
		src: "/images/yachts/sinot-nature-3.png",
		title: "Nature Design - Expansive Decks",
	},
	{
		alt: "Nature - Guest Bedroom",
		id: 5,
		src: "/images/yachts/sinot-nature-4.png",
		title: "Nature Design - Guest Bedroom",
	},
	{
		alt: "Beach Design",
		id: 6,
		src: "/images/yachts/sinot-beach.png",
		title: "Beach Design",
	},
	{
		alt: "Aqua Design - Owner's Suite",
		id: 7,
		src: "/images/yachts/sinot-aqua-owners-suite.png",
		title: "Aqua Design - Owner's Suite",
	},
];

const VIDEOS: Video[] = [
	{
		id: 1,
		iframeTitle: "Art of Life Design",
		title: "Art of Life Design",
		videoSrc: "https://player.vimeo.com/video/290705961?h=9cfff6a399",
	},
	{
		id: 2,
		iframeTitle: "Nature Design",
		title: "Nature Design",
		videoSrc: "https://player.vimeo.com/video/235907283?h=35a2fec5db",
	},
	{
		id: 3,
		iframeTitle: "Zen Design",
		title: "Zen Design",
		videoSrc: "https://player.vimeo.com/video/184474900?h=bef5fe895d",
	},
];

/**
 * Page showcasing yacht designs with images and videos.
 */
const DESIGNS = [
	{ name: "Aware", url: "https://sinot.com/aware/" },
	{ name: "Beach", url: "https://sinot.com/beach/" },
	{ name: "Poetry", url: "https://sinot.com/poetry/" },
	{ name: "Aqua", url: "https://sinot.com/aqua/" },
	{ name: "The Art of Life", url: "https://sinot.com/the-art-of-life/" },
	{ name: "Nature", url: "https://sinot.com/nature/" },
	{ name: "Zen", url: "https://sinot.com/zen/" },
	{ name: "Balance", url: "https://sinot.com/balance/" },
];

/**
 * Page showcasing yacht designs with images and videos.
 */
export const YachtsPage = (): JSX.Element => (
	<>
		<Meta title={PAGE_TITLE} />
		<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
			<WithSideMenu menu={<SubjectMenu />}>
				<Layout.PageHeader title={PAGE_TITLE} />
				<Columns>
					<article>
						<Paragraph>
							The design of this yacht is called <em>Nature</em>.
						</Paragraph>
						<Paragraph>
							I&apos;d do just about anything to own this beautiful beast... Is
							anyone feeling generous?
						</Paragraph>
						<Paragraph>
							I love the Japanese influence, low profile, clean lines, and
							brooding color. The bow panels on either side slide back to expose
							the floor-to-ceiling windows of the upper observation lounge.
							Large doors fold down from the sides—becoming decks from which you
							can dangle your feet in warm waters.
						</Paragraph>
						<Paragraph>
							Imagine slipping through tropical waters with a fine drink in your
							hand.
						</Paragraph>
						<Paragraph>
							<TextLink
								href="https://sinot.com/nature/"
								text="Sinot Yacht Architecture and Design"
							/>{" "}
							has a range of other beautiful designs:{" "}
							{DESIGNS.map(({ name, url }, index) => (
								<span key={name}>
									{index === DESIGNS.length - 1 ? "and " : null}
									<TextLink href={url} text={name} />
									{index === DESIGNS.length - 1 ? "." : ", "}
								</span>
							))}
						</Paragraph>
						{IMAGES.map((img) => (
							<ImageBlock key={img.id} {...img} />
						))}
					</article>
					<Videos aria-labelledby="yacht-videos">
						<SectionHeading id="yacht-videos">Videos</SectionHeading>
						{VIDEOS.map((video) => (
							<VideoEmbed key={video.id} {...video} />
						))}
					</Videos>
				</Columns>
			</WithSideMenu>
		</Layout.Main>
	</>
);

YachtsPage.displayName = "YachtsPage";
export default YachtsPage;

const Columns = styled.div`
  display: grid;
  gap: 24px;

  @media screen and (min-width: 1200px) {
    grid-template-columns: minmax(0, 1fr) 320px;
    align-items: start;
  }
`;

const Videos = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;
