import { useEffect, useEffectEvent, useRef, useState } from "react";

export default function useScroll({
	isWindow = false,
	smooth = true,
	threshold = 450,
} = {}) {
	const [isAtBottom, setIsAtBottom] = useState(false);
	const ref = useRef(isWindow ? globalThis : null);

	const goTop = () => {
		const element = ref.current;
		element?.scrollTo({
			behavior: smooth ? "smooth" : "auto",
			top: 0,
		});
	};

	const goBottom = () => {
		const element =
			ref.current instanceof Window ? document.documentElement : ref.current;
		if (element != null && ref.current != null && "scrollHeight" in element) {
			ref.current.scrollTo({
				behavior: smooth ? "smooth" : "auto",
				top: element.scrollHeight,
			});
		}
	};

	const handleScroll = useEffectEvent(() => {
		if (ref.current == null) {
			return;
		}

		let isBottomStatus = false;
		if (ref.current instanceof Window) {
			const currentScrollTop = window.innerHeight + window.scrollY;
			isBottomStatus =
				currentScrollTop >= document.documentElement.offsetHeight - threshold;
		} else {
			// TODO: implement element scroll detection
		}
		setIsAtBottom(isBottomStatus);
	});

	useEffect(() => {
		if (isWindow) {
			window.addEventListener("scroll", handleScroll);
			return () => {
				window.removeEventListener("scroll", handleScroll);
			};
		}
		return () => {
			// No cleanup needed for non-window case
		};
	}, [isWindow]);

	return { goBottom, goTop, isAtBottom, ref };
}

