import { sanitizeUrl } from "@lib/utils/helpersSecurity";
import parse, {
	type DOMNode,
	domToReact,
	Element,
	type HTMLReactParserOptions,
} from "html-react-parser";
import { Fragment, type JSX } from "react";
import RenderCode from "./RenderCode";

type RenderHtmlProps = {
	readonly text?: string;
};

// Tags that can execute code or load external resources — removed entirely,
// except YouTube videos.
const BLOCKED_TAGS = new Set(["embed", "iframe", "object", "script", "style"]);

const YOUTUBE_EMBED_URL = "https://www.youtube.com/embed/";

const renderBlockedTag = ({ attribs, tagName }: Element): JSX.Element => {
	if (
		tagName === "iframe" &&
		"src" in attribs &&
		attribs.src.startsWith(YOUTUBE_EMBED_URL)
	) {
		return (
			<iframe
				allowFullScreen={true}
				height={attribs.height}
				loading="lazy"
				referrerPolicy="strict-origin-when-cross-origin"
				sandbox="allow-presentation allow-same-origin allow-scripts"
				src={attribs.src}
				title={attribs.title || "YouTube video"}
				width={attribs.width}
			/>
		);
	}

	// The parser only replaces a tag with an element; null or false keeps it.
	return <Fragment />;
};

const options: HTMLReactParserOptions = {
	replace: (domNode: DOMNode) => {
		if (!(domNode instanceof Element)) return null;

		if (BLOCKED_TAGS.has(domNode.tagName)) return renderBlockedTag(domNode);

		if (domNode.tagName === "pre") {
			return (
				<RenderCode>
					{domToReact(domNode.children as DOMNode[], options)}
				</RenderCode>
			);
		}

		// Sanitize href on anchor elements to block javascript: navigation.
		if (domNode.tagName === "a" && "href" in domNode.attribs) {
			return (
				<a href={sanitizeUrl(domNode.attribs.href)}>
					{domToReact(domNode.children as DOMNode[], options)}
				</a>
			);
		}

		return null;
	},
};

const parseHtml = (htmlText?: string) => {
	return htmlText ? parse(htmlText, options) : null;
};

const RenderHtml = ({ text }: RenderHtmlProps) => {
	return <>{parseHtml(text)}</>;
};

export default RenderHtml;
