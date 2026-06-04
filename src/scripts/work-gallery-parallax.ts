const PROGRESS_PROP = '--work-progress';

function setProgress(section: HTMLElement, stage: HTMLElement) {
	const vh = window.innerHeight;
	const { top, height } = stage.getBoundingClientRect();

	const total = vh + height;
	const progress = total > 0
		? Math.min(1, Math.max(0, (vh - top) / total))
		: 0;

	section.style.setProperty(PROGRESS_PROP, String(progress));
}

function isEnabled() {
	return !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
	       !window.matchMedia('(max-width: 767px)').matches;
}

export function initWorkGalleryParallax() {
	const section = document.querySelector<HTMLElement>('#work');
	const stage = section?.querySelector<HTMLElement>('.work-gallery__stage');
	if (!section || !stage) return () => {};

	let active = false;
	let ticking = false;

	const update = () => {
		ticking = false;
		if (!active || !isEnabled()) return;
		setProgress(section, stage);
	};

	const onScroll = () => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(update);
	};

	const observer = new IntersectionObserver(([entry]) => {
		active = entry.isIntersecting;

		if (active && isEnabled()) {
			setProgress(section, stage);
			window.addEventListener('scroll', onScroll, { passive: true });
		} else {
			window.removeEventListener('scroll', onScroll);
			section.style.setProperty(PROGRESS_PROP, '0');
		}
	});

	observer.observe(stage);

	return () => {
		active = false;
		window.removeEventListener('scroll', onScroll);
		observer.disconnect();
	};
}