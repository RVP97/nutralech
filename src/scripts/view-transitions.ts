/**
 * World-class editorial View Transitions on top of Astro's ClientRouter (src/layouts/Layout.astro).
 *
 * Key capabilities:
 * 1. Directional spatial choreography (`data-vt-mode` on <html>):
 *    - `drill-in`:       hub -> detail (/blog -> /blog/[slug], /herramientas -> /herramientas/calculadora-*)
 *    - `drill-out`:      detail -> hub (browser Back OR explicit `data-vt-back` breadcrumbs)
 *    - `editorial-swap`: top-level route transitions with serene editorial rise/settle
 * 2. True shared-element cover photo flight (`vt-photo`):
 *    - Explicitly targets `[data-vt-hero]` / `[data-vt-photo]` and NEVER decorative `aria-hidden`
 *      background plaster walls (`hero-plaster-bg.webp`).
 *    - Preserves continuous rounded corners (`border-radius: 22px`) & soft shadow across the entire flight.
 *    - Works seamlessly in ALL three flows: /blog card -> article, article -> /blog card (Back or
 *      "← Volver al blog"), and "Sigue leyendo" related card -> next article.
 * 3. Gliding rose active navbar pill (`nav-active-pill`):
 *    - Smoothly slides horizontally across the floating navbar whenever both routes highlight a tab.
 * 4. Instantaneous scroll reset:
 *    - Temporarily disables smooth scrolling during swap so Chrome never captures mid-scroll frames.
 */

const PHOTO = "vt-photo";
const NAV_PILL = "nav-active-pill";
const MIN_SIZE = 120;
const MIN_VISIBLE = 0.35;
const LAND_WAIT_MS = 320;
const FLIGHT_MS = 460;
const DISSOLVE_MS = 140;
const OVERLAY_IN_DELAY_MS = 240;
const OVERLAY_IN_MS = 180;
const OVERLAY_OUT_MS = 110;
const MAX_OVERLAYS = 4;

const sheet = new CSSStyleSheet();
document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

const reducedMotion = () =>
	matchMedia("(prefers-reduced-motion: reduce)").matches;
const animated = () => !!document.startViewTransition && !reducedMotion();

const cleanPath = (p: string) =>
	p.replace(/\.html$/, "").replace(/\/$/, "") || "/";

/** Classify route depth so hub <-> detail navigation uses spatial drill-in / drill-out choreography. */
function routeDepth(pathname: string): number {
	const p = cleanPath(pathname);
	if (p === "/") return 0;
	const parts = p.split("/").filter(Boolean);
	return parts.length; // /blog = 1, /blog/slug = 2, /herramientas/calculadora-x = 2
}

type TransitionMode = "drill-in" | "drill-out" | "editorial-swap";

function classifyMode(
	fromPath: string,
	toPath: string,
	direction: string,
	source?: Element | null,
): TransitionMode {
	const from = cleanPath(fromPath);
	const to = cleanPath(toPath);
	const dFrom = routeDepth(from);
	const dTo = routeDepth(to);

	if (source instanceof HTMLElement && source.closest("[data-vt-back]")) {
		return "drill-out";
	}
	if (direction === "back") {
		if (dTo < dFrom) return "drill-out";
		return "editorial-swap";
	}
	if (dTo > dFrom && (to.startsWith(`${from}/`) || dFrom === 1)) {
		return "drill-in";
	}
	if (dTo < dFrom && from.startsWith(`${to}/`)) {
		return "drill-out";
	}
	// Lateral article-to-article jump via "Sigue leyendo" card feels like drilling into the next story
	if (
		dFrom === 2 &&
		dTo === 2 &&
		from.startsWith("/blog/") &&
		to.startsWith("/blog/")
	) {
		return "drill-in";
	}
	return "editorial-swap";
}

function clearBand(): { top: number; bottom: number } {
	let top = 0;
	let bottom = innerHeight;
	for (const el of document.querySelectorAll(
		"[data-navbar], [data-booking-bar]",
	)) {
		const r = el.getBoundingClientRect();
		if (!r.height || getComputedStyle(el).visibility === "hidden") continue;
		if (r.top <= 28 && r.bottom < innerHeight / 2)
			top = Math.max(top, r.bottom);
		else if (r.bottom >= innerHeight - 1 && r.top > innerHeight / 2)
			bottom = Math.min(bottom, r.top);
	}
	return { top, bottom };
}

function visibleArea(el: Element): number {
	const r = el.getBoundingClientRect();
	const band = clearBand();
	let left = Math.max(r.left, 0);
	let top = Math.max(r.top, band.top);
	let right = Math.min(r.right, innerWidth);
	let bottom = Math.min(r.bottom, band.bottom);
	for (
		let p = el.parentElement;
		p && p !== document.body;
		p = p.parentElement
	) {
		if (right <= left || bottom <= top) return 0;
		const s = getComputedStyle(p);
		if (s.overflowX === "visible" && s.overflowY === "visible") continue;
		const c = p.getBoundingClientRect();
		left = Math.max(left, c.left);
		top = Math.max(top, c.top);
		right = Math.min(right, c.right);
		bottom = Math.min(bottom, c.bottom);
	}
	return Math.max(0, right - left) * Math.max(0, bottom - top);
}

const area = (el: Element) => {
	const r = el.getBoundingClientRect();
	return r.width * r.height;
};

/** Rejects decorative backgrounds (`aria-hidden="true"` / `data-vt-ignore`), tiny icons, and off-screen photos. */
function usable(img: HTMLImageElement, landing = false): boolean {
	if (
		img.getAttribute("aria-hidden") === "true" ||
		img.hasAttribute("data-vt-ignore") ||
		img.closest('[aria-hidden="true"], [data-vt-ignore]')
	) {
		return false;
	}
	if (!landing && (!img.complete || !img.naturalWidth)) return false;
	const r = img.getBoundingClientRect();
	if (r.width < MIN_SIZE || r.height < MIN_SIZE) return false;
	if (
		img.checkVisibility &&
		!img.checkVisibility({ opacityProperty: true, visibilityProperty: true })
	) {
		return false;
	}
	const minVis = landing && img.hasAttribute("data-vt-hero") ? 0.15 : MIN_VISIBLE;
	return visibleArea(img) >= r.width * r.height * minVis;
}

const largest = (imgs: HTMLImageElement[]) =>
	imgs.sort((a, b) => visibleArea(b) - visibleArea(a))[0];

/** Find the editorial photo owned by a clicked card link. */
function photoFor(
	link: HTMLAnchorElement,
	landing = false,
): HTMLImageElement | undefined {
	const ok = (img: HTMLImageElement) => usable(img, landing);
	const explicit = [
		...link.querySelectorAll<HTMLImageElement>("img[data-vt-photo]"),
	].filter(ok);
	if (explicit.length) return largest(explicit);

	const marked = link.closest("[data-vt-card]");
	if (marked) {
		if (marked.getAttribute("data-vt-card") === "none") return;
		const markedImgs = [
			...marked.querySelectorAll<HTMLImageElement>(
				"img[data-vt-photo], img",
			),
		].filter(ok);
		if (markedImgs.length) return largest(markedImgs);
	}

	const own = [...link.querySelectorAll<HTMLImageElement>("img")].filter(ok);
	if (own.length) return largest(own);
	return undefined;
}

/** The destination page's explicit hero/cover image (never decorative plaster backgrounds!). */
function hero(landing = false): HTMLImageElement | undefined {
	const explicit = document.querySelector<HTMLImageElement>(
		"img[data-vt-hero]",
	);
	if (explicit) return usable(explicit, landing) ? explicit : undefined;
	return undefined;
}

/** Locate the card photo on a hub page linking to `path` (for drill-out / Back return flight). */
function photoLinkingTo(path: string): HTMLImageElement | undefined {
	const target = cleanPath(path);
	const photos: HTMLImageElement[] = [];
	for (const a of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
		if (a.origin !== location.origin || cleanPath(a.pathname) !== target)
			continue;
		const img = photoFor(a, true);
		if (img) photos.push(img);
	}
	return photos.length ? largest(photos) : undefined;
}

function overlaysOf(img: HTMLImageElement): HTMLElement[] {
	const r = img.getBoundingClientRect();
	const found: HTMLElement[] = [];
	let branch: Element = img;
	for (let box = img.parentElement, depth = 0; box && depth < 6; depth++) {
		if (box === document.body || box.matches("main, [data-navbar]")) break;
		const b = box.getBoundingClientRect();
		if (b.width * b.height > r.width * r.height * 2) break;
		for (const child of box.children) {
			if (child === branch || !(child instanceof HTMLElement)) continue;
			if (
				!(
					branch.compareDocumentPosition(child) &
					Node.DOCUMENT_POSITION_FOLLOWING
				)
			)
				continue;
			const s = getComputedStyle(child);
			if (
				s.position === "static" ||
				s.position === "fixed" ||
				s.display === "none"
			)
				continue;
			const c = child.getBoundingClientRect();
			const w = Math.min(c.right, r.right) - Math.max(c.left, r.left);
			const h = Math.min(c.bottom, r.bottom) - Math.max(c.top, r.top);
			if (w > 1 && h > 1) found.push(child);
		}
		branch = box;
		box = box.parentElement;
	}
	return found.slice(0, MAX_OVERLAYS);
}

async function warm(imgs: HTMLImageElement[]) {
	const box = document.createElement("div");
	box.style.cssText =
		"position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;top:0;left:0";
	box.setAttribute("aria-hidden", "true");
	const decodes: Promise<unknown>[] = [];
	for (const img of imgs) {
		const picture = img.parentElement?.matches("picture")
			? img.parentElement
			: img;
		const copy = document.importNode(picture, true) as HTMLElement;
		const copyImg =
			copy instanceof HTMLImageElement ? copy : copy.querySelector("img");
		if (!copyImg) continue;
		copyImg.loading = "eager";
		copyImg.removeAttribute("style");
		box.append(copy);
		decodes.push(copyImg.decode().catch(() => {}));
	}
	if (!decodes.length) return;
	document.body.append(box);
	await Promise.race([
		Promise.all(decodes),
		new Promise((resolve) => setTimeout(resolve, LAND_WAIT_MS)),
	]);
	box.remove();
}

let named: HTMLElement[] = [];
function nameAs(el: HTMLElement, value: string) {
	el.style.viewTransitionName = value;
	named.push(el);
}

let flight:
	| {
			from: HTMLImageElement;
			fromSrc: string;
			fromArea: number;
			land: () => HTMLImageElement | undefined;
	  }
	| undefined;

let pillFlight = false;

function clear() {
	for (const el of named) el.style.viewTransitionName = "";
	named = [];
	flight = undefined;
	pillFlight = false;
	document.documentElement.removeAttribute("data-vt-mode");
	document.documentElement.style.removeProperty("scroll-behavior");
	sheet.replaceSync("");
}

function visibleNavPill(doc: Document = document): HTMLElement | null {
	const pill = doc.querySelector<HTMLElement>("[data-nav-pill]");
	if (!pill) return null;
	if (doc === document) {
		const r = pill.getBoundingClientRect();
		if (!r.width || !r.height) return null;
	}
	return pill;
}

document.addEventListener("astro:before-preparation", (e) => {
	clear();
	if (!animated()) return;
	if (cleanPath(e.to.pathname) === cleanPath(e.from.pathname)) return;

	const fromPath = cleanPath(e.from.pathname);
	const toPath = cleanPath(e.to.pathname);
	const mode = classifyMode(fromPath, toPath, e.direction, e.sourceElement);
	document.documentElement.dataset.vtMode = mode;

	let from: HTMLImageElement | undefined;
	let land: () => HTMLImageElement | undefined = () => undefined;

	if (mode === "drill-out") {
		from = hero();
		land = () => photoLinkingTo(fromPath);
	} else if (e.sourceElement instanceof HTMLAnchorElement) {
		from = photoFor(e.sourceElement);
		if (from) land = () => hero(true);
	}

	const oldPill = visibleNavPill(document);

	const load = e.loader;
	e.loader = async () => {
		await load();
		const doc = e.newDocument;
		if (!doc || e.signal.aborted) return;

		// Glide the navbar active rose pill smoothly ONLY when the active top-level tab actually changes
		const newPill = visibleNavPill(doc);
		const oldHref = oldPill?.closest("a")?.getAttribute("href");
		const newHref = newPill?.closest("a")?.getAttribute("href");
		if (oldPill && newPill && oldHref && newHref && oldHref !== newHref) {
			pillFlight = true;
			nameAs(oldPill, NAV_PILL);
		}

		if (!from) return;
		flight = {
			from,
			fromSrc: from.currentSrc || from.src,
			fromArea: area(from),
			land,
		};

		const targets =
			mode === "drill-out"
				? [...doc.querySelectorAll<HTMLAnchorElement>("a[href]")]
						.filter(
							(a) =>
								cleanPath(new URL(a.href, e.to).pathname) ===
								fromPath,
						)
						.flatMap((a) => [
							...(
								a.closest("[data-vt-card]") ?? a
							).querySelectorAll<HTMLImageElement>(
								"img[data-vt-photo], img",
							),
						])
						.slice(0, 4)
				: [
						...doc.querySelectorAll<HTMLImageElement>(
							"img[data-vt-hero]",
						),
					].slice(0, 1);

		for (const img of targets) img.loading = "eager";
		await warm(targets);
		if (!flight || e.signal.aborted) return;

		nameAs(flight.from, PHOTO);
		for (const [i, el] of overlaysOf(flight.from).entries()) {
			nameAs(el, `vt-out-${i}`);
		}
	};
});

document.addEventListener("astro:before-swap", (e) => {
	if (!animated()) return;
	// Force instant scroll-reset before Chrome captures the incoming snapshot
	document.documentElement.style.scrollBehavior = "auto";
	// Preserve data-vt-mode on the incoming <html> element so CSS selectors apply cleanly
	const mode = document.documentElement.dataset.vtMode;
	if (mode && e.newDocument?.documentElement) {
		e.newDocument.documentElement.dataset.vtMode = mode;
	}
	e.viewTransition?.finished.finally(clear);
});

document.addEventListener("astro:after-swap", () => {
	if (!animated()) return;
	settle();

	if (pillFlight) {
		const nextPill = visibleNavPill(document);
		if (nextPill) nameAs(nextPill, NAV_PILL);
	}

	if (!flight) return;
	const next = flight.land();
	const rules: string[] = [];
	const leaving = named.filter((el) =>
		el.style.viewTransitionName.startsWith("vt-out-"),
	).length;

	for (let i = 0; i < leaving; i++) {
		rules.push(
			`::view-transition-group(vt-out-${i}){z-index:13;animation:none}`,
			`::view-transition-old(vt-out-${i}){animation:vt-fade-out ${OVERLAY_OUT_MS}ms ease both}`,
		);
	}

	if (next) {
		nameAs(next, PHOTO);
		overlaysOf(next).forEach((el, i) => {
			nameAs(el, `vt-in-${i}`);
			rules.push(
				`::view-transition-group(vt-in-${i}){z-index:13;animation:none}`,
				`::view-transition-new(vt-in-${i}){animation:vt-fade-in ${OVERLAY_IN_MS}ms ease ${OVERLAY_IN_DELAY_MS}ms both}`,
			);
		});

		const sameImage =
			(next.currentSrc || next.src) &&
			(next.currentSrc || next.src) === flight.fromSrc;
		if (sameImage) {
			// Exact same high-res editorial image: zero crossfade ghosting — single solid photographic glide!
			rules.push(
				`::view-transition-old(${PHOTO}){opacity:0;animation:none}`,
				`::view-transition-new(${PHOTO}){opacity:1;animation:none}`,
			);
		} else {
			const delay =
				area(next) >= flight.fromArea ? 0 : FLIGHT_MS - DISSOLVE_MS;
			rules.push(
				`::view-transition-new(${PHOTO}){animation:vt-fade-in ${DISSOLVE_MS}ms linear ${delay}ms both}`,
			);
		}
	} else {
		rules.push(
			`::view-transition-group(${PHOTO}){animation:none}`,
			`::view-transition-old(${PHOTO}){animation:vt-fade-out 180ms ease both}`,
		);
	}

	sheet.replaceSync(rules.join(""));
});

function settle() {
	const preCenter = (
		window as Window & { __carouselPreCenter?: (root: HTMLElement) => void }
	).__carouselPreCenter;
	if (preCenter) {
		for (const c of document.querySelectorAll<HTMLElement>(
			"[data-carousel]",
		))
			preCenter(c);
	}
	for (const el of document.querySelectorAll<HTMLElement>(".motion-enter"))
		el.style.animation = "none";
	for (const el of document.querySelectorAll<HTMLElement>(".motion-inview")) {
		const r = el.getBoundingClientRect();
		if (r.bottom <= 0 || r.top >= innerHeight) continue;
		el.style.transition = "none";
		el.classList.add("is-inview");
		requestAnimationFrame(() =>
			requestAnimationFrame(() => el.style.removeProperty("transition")),
		);
	}
}
