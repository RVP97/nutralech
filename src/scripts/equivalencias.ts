/**
 * Full-bleed Karmelita × Matt Rothenberg interactive "Tu Mesa de Equivalencias" showcase.
 *   - Edge-to-edge locked-camera photography with 880ms horizontal clip-path curtain wipes
 *   - Automatic scroll-driven sunlight progression (morning -> golden afternoon -> candlelit
 *     evening) across 3 pixel-locked passes so every visitor experiences the lighting shift naturally
 *   - 100% pixel-registered optical macro zoom: each 2.7K Nano Banana 3 super-resolution tile
 *     is mounted inside the zoomed plate container at its exact normalized crop rectangle so
 *     zoom-in, cross-plate camera pan (Proteína -> Carbohidratos -> Grasa), and zoom-out move
 *     in zero-seam hardware-accelerated lockstep on the exact same dish.
 */

export type MealId = "comida" | "desayuno" | "cena" | "musculo" | "hormonal";
export type FocusId = "proteina" | "carbohidrato" | "grasa";

export interface MealMeta {
	id: MealId;
	label: string;
	goal: string;
	headline: string;
	benefit: string;
	supportsLightArc?: boolean;
	supportsMacros?: boolean;
	wide: string;
	golden?: string;
	evening?: string;
}

export interface FocusMeta {
	id: FocusId;
	title: string;
	shortLabel: string;
	subtitle: string;
	/** Hotspot dot coordinate in normalized wide-image space (0..1). */
	p: [number, number];
	/** Exact 16:9 normalized crop rectangle inside comida.webp for 1:1 macro tile registration. */
	rect: { x: number; y: number; w: number; h: number };
	macro: string;
	body: string;
	rows: [string, string][];
}

export const MEALS: Record<MealId, MealMeta> = {
	comida: {
		id: "comida",
		label: "Comida",
		goal: "Equilibrio diario",
		headline: "Equilibrio diario",
		benefit:
			"Salmón, camote rostizado, aguacate y toronja: porciones calibradas con equivalencias libres.",
		supportsLightArc: true,
		supportsMacros: true,
		wide: "/images/equivalencias/comida.webp",
		golden: "/images/equivalencias/comida-golden.webp",
		evening: "/images/equivalencias/comida-evening.webp",
	},
	desayuno: {
		id: "desayuno",
		label: "Desayuno",
		goal: "Energía real",
		headline: "Desayuno sin picos",
		benefit:
			"Pan de masa madre, aguacate, huevo pochado y yogurt con higos para sostener tu mañana.",
		wide: "/images/equivalencias/desayuno.webp",
	},
	cena: {
		id: "cena",
		label: "Cena",
		goal: "Pérdida de grasa",
		headline: "Cena ligera y saciante",
		benefit:
			"Pechuga a las hierbas, quinoa, calabacitas y panela: disfrutas tu noche sin culpa ni hambre.",
		wide: "/images/equivalencias/cena.webp",
	},
	musculo: {
		id: "musculo",
		label: "Músculo",
		goal: "Rendimiento",
		headline: "Masa muscular",
		benefit:
			"Arrachera magra, arroz integral con frijoles y aguacate calibrados para tu entrenamiento.",
		wide: "/images/equivalencias/musculo.webp",
	},
	hormonal: {
		id: "hormonal",
		label: "Hormonal",
		goal: "SOP y bienestar",
		headline: "Salud hormonal y SOP",
		benefit:
			"Trucha al limón, broccolini, edamame, hummus y frutos rojos con enfoque antiinflamatorio.",
		wide: "/images/equivalencias/hormonal.webp",
	},
};

export const FOCUSES: Record<FocusId, FocusMeta> = {
	proteina: {
		id: "proteina",
		title: "Proteína",
		shortLabel: "Proteína",
		subtitle: "Salmón sellado a las hierbas",
		p: [0.415, 0.39],
		rect: {
			x: 490 / 1920,
			y: 200 / 1080,
			w: 853 / 1920,
			h: 480 / 1080,
		},
		macro: "/images/equivalencias/macro-proteina.webp",
		body: "Nunca te quedas atascada en pollo y lechuga. Cada porción de tu plan incluye equivalencias exactas para variar en casa o fuera.",
		rows: [
			["En este plato", "120 g salmón a la plancha"],
			["Equivale a", "100 g pechuga · 120 g pescado blanco"],
			["Opción rápida", "2 huevos enteros + 2 claras · 120 g atún"],
			["Base vegetal", "150 g tofu firme · 1 tz edamame cocido"],
		],
	},
	carbohidrato: {
		id: "carbohidrato",
		title: "Carbohidrato complejo",
		shortLabel: "Carbohidratos",
		subtitle: "Camote rostizado con romero",
		p: [0.435, 0.665],
		rect: {
			x: 547 / 1920,
			y: 491 / 1080,
			w: 817 / 1920,
			h: 460 / 1080,
		},
		macro: "/images/equivalencias/macro-carbohidrato.webp",
		body: "No eliminamos carbohidratos: ajustamos porciones a tu rutina con intercambios reales de cocina cotidiana mexicana.",
		rows: [
			["En este plato", "150 g camote al horno con romero"],
			["Equivale a", "2 tortillas de maíz · 2/3 tz arroz integral"],
			["En desayuno", "2 rebanadas masa madre · 1/2 tz avena"],
			["Otra opción", "1/2 tz quinoa cocida · 1 tz frijoles"],
		],
	},
	grasa: {
		id: "grasa",
		title: "Grasa saludable y fibra",
		shortLabel: "Grasa y fibra",
		subtitle: "Aguacate Hass, toronja y pepitas",
		p: [0.595, 0.655],
		rect: {
			x: 874 / 1920,
			y: 405 / 1080,
			w: 893 / 1920,
			h: 502 / 1080,
		},
		macro: "/images/equivalencias/macro-grasa.webp",
		body: "Las grasas saludables y fibra fresca cuidan tus hormonas, energía y saciedad para que disfrutes cada plato.",
		rows: [
			["En este plato", "1/3 aguacate Hass + pepitas + toronja"],
			["Equivale a", "1 cda aceite de oliva extra virgen"],
			["Snack / swap", "15 g almendras o nueces · 2 cdas hummus"],
			["Vegetales", "Hojas verdes, rábano, calabacita y cítricos"],
		],
	},
};

export const FOCUS_ORDER: FocusId[] = ["proteina", "carbohidrato", "grasa"];

let cleanupCurrent: (() => void) | undefined;

export function initEquivalenciasStudio(): void {
	cleanupCurrent?.();
	cleanupCurrent = undefined;

	const root = document.querySelector<HTMLElement>("[data-eq-studio]");
	if (!root) return;

	const stage = root.querySelector<HTMLElement>("[data-eq-stage]");
	const box = root.querySelector<HTMLElement>("[data-eq-box]");
	const setA = root.querySelector<HTMLElement>("[data-eq-set='a']");
	const setB = root.querySelector<HTMLElement>("[data-eq-set='b']");
	const macroTiles = new Map<FocusId, HTMLImageElement>();
	for (const img of root.querySelectorAll<HTMLImageElement>(
		"[data-eq-macro-tile]",
	)) {
		const id = img.dataset.eqMacroTile as FocusId | undefined;
		if (id && id in FOCUSES) macroTiles.set(id, img);
	}

	const mealButtons = [
		...root.querySelectorAll<HTMLButtonElement>("[data-eq-meal]"),
	];
	const spotBtns = [
		...root.querySelectorAll<HTMLButtonElement>("[data-eq-spot]"),
	];
	const plateSpotBtns = box
		? [...box.querySelectorAll<HTMLButtonElement>("[data-eq-spot]")]
		: [];
	const openMacroBtn = root.querySelector<HTMLButtonElement>(
		"[data-eq-open-macro]",
	);
	const backBtns = [
		...root.querySelectorAll<HTMLButtonElement>("[data-eq-back]"),
	];
	const prevBtns = [
		...root.querySelectorAll<HTMLButtonElement>("[data-eq-prev]"),
	];
	const nextBtns = [
		...root.querySelectorAll<HTMLButtonElement>("[data-eq-next]"),
	];
	const goalEls = [...root.querySelectorAll<HTMLElement>("[data-eq-goal]")];
	const headlineEls = [
		...root.querySelectorAll<HTMLElement>("[data-eq-headline]"),
	];
	const benefitEls = [
		...root.querySelectorAll<HTMLElement>("[data-eq-benefit]"),
	];
	const macroTitleEls = [
		...root.querySelectorAll<HTMLElement>("[data-eq-macro-title]"),
	];
	const macroSubtitleEls = [
		...root.querySelectorAll<HTMLElement>("[data-eq-macro-subtitle]"),
	];
	const macroBodyEls = [
		...root.querySelectorAll<HTMLElement>("[data-eq-macro-body]"),
	];
	const macroRowsEls = [
		...root.querySelectorAll<HTMLElement>("[data-eq-macro-rows]"),
	];
	const macroCountEls = [
		...root.querySelectorAll<HTMLElement>("[data-eq-macro-count]"),
	];

	if (!stage || !box || !setA || !setB) return;

	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const sets = [setA, setB];
	let activeSet = 0;
	let wipeTicket = 0;
	let macroTicket = 0;
	let scrollRaf = 0;

	const state: { meal: MealId; light: number; focus: FocusId | null } = {
		meal: "comida",
		light: 0,
		focus: null,
	};

	const loadImg = (el: HTMLImageElement, src: string) =>
		new Promise<void>((resolve) => {
			if (
				el.getAttribute("src") === src &&
				el.complete &&
				el.naturalWidth > 0
			) {
				resolve();
				return;
			}
			el.onload = () => resolve();
			el.onerror = () => resolve();
			el.src = src;
		});

	const coverBox = (w: number, h: number) => {
		const cw = Math.max(w, (h * 16) / 9);
		const ch = (cw * 9) / 16;
		return { x: (w - cw) / 2, y: (h - ch) / 2, w: cw, h: ch };
	};

	const layoutStage = () => {
		const w = stage.clientWidth;
		const h = stage.clientHeight;
		if (!w || !h) return;
		const a = coverBox(w, h);
		box.style.left = `${a.x}px`;
		box.style.top = `${a.y}px`;
		box.style.width = `${a.w}px`;
		box.style.height = `${a.h}px`;

		if (!state.focus) {
			box.style.transform = "translate3d(0, 0, 0) scale(1)";
			return;
		}

		const f = FOCUSES[state.focus];
		const s = 1 / f.rect.w;
		let tx = -f.rect.x * s * a.w;
		const ty = -f.rect.y * s * a.h;

		if (w < 768) {
			const desiredTx = w / 2 - a.x - s * f.p[0] * a.w;
			const minTx = w - a.x - s * (f.rect.x + f.rect.w) * a.w;
			const maxTx = -a.x - s * f.rect.x * a.w;
			tx = Math.min(maxTx, Math.max(minTx, desiredTx));
		}

		box.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
	};

	const applyLightLayers = () => {
		const activeLight =
			!state.focus && MEALS[state.meal].supportsLightArc && !reducedMotion
				? state.light
				: 0;
		const goldenOpacity = Math.min(1, Math.max(0, activeLight));
		const eveningOpacity = Math.min(1, Math.max(0, activeLight - 1));
		for (const s of sets) {
			const goldenImg = s.children[1] as HTMLImageElement | undefined;
			const eveImg = s.children[2] as HTMLImageElement | undefined;
			if (goldenImg) goldenImg.style.opacity = goldenOpacity.toFixed(3);
			if (eveImg) eveImg.style.opacity = eveningOpacity.toFixed(3);
		}
		root.dataset.eqTheme = activeLight >= 1.38 ? "evening" : "day";
	};

	const updateLightFromScroll = () => {
		scrollRaf = 0;
		if (reducedMotion) return;
		const rect = stage.getBoundingClientRect();
		const vh = window.innerHeight || 900;
		// Morning (0) while entering & parked at top -> golden afternoon (1) -> candlelit dinner (2)
		const startTop = Math.min(90, vh * 0.1);
		const endTop = -Math.max(260, rect.height * 0.42);
		const raw = Math.min(
			1,
			Math.max(0, (startTop - rect.top) / Math.max(startTop - endTop, 1)),
		);
		state.light = raw * 2;
		applyLightLayers();
	};

	const onScroll = () => {
		if (!scrollRaf) scrollRaf = requestAnimationFrame(updateLightFromScroll);
	};

	const showMeal = async (mode: "wipe" | "fade" | "cut") => {
		const ticket = ++wipeTicket;
		const next = sets[1 - activeSet];
		const prev = sets[activeSet];
		const imgs = [...next.children] as HTMLImageElement[];
		const meta = MEALS[state.meal];

		await Promise.all([
			loadImg(imgs[0], meta.wide),
			loadImg(imgs[1], meta.golden ?? meta.wide),
			loadImg(imgs[2], meta.evening ?? meta.wide),
		]);
		if (ticket !== wipeTicket) return;

		next.style.zIndex = "2";
		prev.style.zIndex = "1";
		activeSet = 1 - activeSet;
		applyLightLayers();

		if (mode === "cut" || reducedMotion) return;
		if (mode === "wipe") {
			next.animate(
				[{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
				{
					duration: 880,
					easing: "cubic-bezier(0.65, 0, 0.35, 1)",
				},
			);
		} else {
			next.animate([{ opacity: 0 }, { opacity: 1 }], {
				duration: 420,
				easing: "cubic-bezier(0.22, 1, 0.36, 1)",
			});
		}
	};

	const syncMacroTiles = async () => {
		const ticket = ++macroTicket;
		const activeFocus = state.focus;
		if (!activeFocus) {
			for (const img of macroTiles.values()) img.classList.remove("is-on");
			return;
		}
		const targetImg = macroTiles.get(activeFocus);
		if (!targetImg) return;
		await loadImg(targetImg, FOCUSES[activeFocus].macro);
		if (ticket !== macroTicket || state.focus !== activeFocus) return;

		for (const [id, img] of macroTiles.entries()) {
			img.classList.toggle("is-on", id === activeFocus);
		}
	};

	const syncMacroSpec = () => {
		if (!state.focus) return;
		const f = FOCUSES[state.focus];
		const idx = FOCUS_ORDER.indexOf(state.focus) + 1;
		for (const el of macroTitleEls) el.textContent = f.title;
		for (const el of macroSubtitleEls) el.textContent = f.subtitle;
		for (const el of macroBodyEls) el.textContent = f.body;
		for (const el of macroCountEls) {
			el.textContent = `${idx} / ${FOCUS_ORDER.length}`;
		}
		for (const rowsEl of macroRowsEls) {
			rowsEl.replaceChildren(
				...f.rows.map(([label, value]) => {
					const row = document.createElement("div");
					row.className =
						"flex items-baseline justify-between gap-4 border-t border-[#FAF5EE]/16 py-2.5 text-xs";
					const dt = document.createElement("dt");
					dt.className =
						"shrink-0 tracking-[0.12em] uppercase text-[#C9BEB2] text-[10px]";
					dt.textContent = label;
					const dd = document.createElement("dd");
					dd.className = "text-right font-medium text-[#FAF5EE]";
					dd.textContent = value;
					row.append(dt, dd);
					return row;
				}),
			);
		}
	};

	const syncUi = () => {
		const meta = MEALS[state.meal];
		for (const el of goalEls) el.textContent = meta.goal;
		for (const el of headlineEls) el.textContent = meta.headline;
		for (const el of benefitEls) el.textContent = meta.benefit;

		for (const b of mealButtons) {
			b.setAttribute("aria-pressed", String(b.dataset.eqMeal === state.meal));
		}

		const showSpots = Boolean(meta.supportsMacros) && !state.focus;
		for (const spot of plateSpotBtns) spot.hidden = !showSpots;

		const focused = Boolean(state.focus);
		root.classList.toggle("is-focused", focused);
		stage.classList.toggle("is-focused", focused);

		applyLightLayers();
		syncMacroSpec();
	};

	const selectMeal = (meal: MealId) => {
		if (meal === state.meal && !state.focus) return;
		const wasFocused = Boolean(state.focus);
		state.meal = meal;
		if (wasFocused) {
			state.focus = null;
			layoutStage();
			void syncMacroTiles();
		}
		syncUi();
		void showMeal(wasFocused ? "cut" : "wipe");
	};

	const setFocus = (focus: FocusId | null) => {
		if (focus === state.focus) return;
		if (focus && state.meal !== "comida") {
			state.meal = "comida";
			void showMeal("fade");
		}
		state.focus = focus;
		syncUi();
		layoutStage();
		void syncMacroTiles();
	};

	const stepFocus = (dir: -1 | 1) => {
		if (!state.focus) return;
		const idx = FOCUS_ORDER.indexOf(state.focus);
		const next =
			FOCUS_ORDER[(idx + dir + FOCUS_ORDER.length) % FOCUS_ORDER.length];
		setFocus(next);
	};

	const onMealClick = (e: Event) => {
		const id = (e.currentTarget as HTMLButtonElement).dataset.eqMeal as
			| MealId
			| undefined;
		if (id && id in MEALS) selectMeal(id);
	};

	const onSpotClick = (e: Event) => {
		const id = (e.currentTarget as HTMLButtonElement).dataset.eqSpot as
			| FocusId
			| undefined;
		if (id && id in FOCUSES) setFocus(id);
	};

	const onOpenMacro = () => setFocus("proteina");
	const onBack = () => setFocus(null);
	const onPrev = () => stepFocus(-1);
	const onNext = () => stepFocus(1);

	const onKeyDown = (e: KeyboardEvent) => {
		if (!state.focus) return;
		if (e.key === "Escape") setFocus(null);
		if (e.key === "ArrowLeft") stepFocus(-1);
		if (e.key === "ArrowRight") stepFocus(1);
	};

	for (const b of mealButtons) b.addEventListener("click", onMealClick);
	for (const b of spotBtns) b.addEventListener("click", onSpotClick);
	for (const b of backBtns) b.addEventListener("click", onBack);
	for (const b of prevBtns) b.addEventListener("click", onPrev);
	for (const b of nextBtns) b.addEventListener("click", onNext);
	openMacroBtn?.addEventListener("click", onOpenMacro);
	window.addEventListener("keydown", onKeyDown);
	window.addEventListener("scroll", onScroll, { passive: true });

	const ro = new ResizeObserver(() => {
		layoutStage();
		updateLightFromScroll();
	});
	ro.observe(stage);

	const io = new IntersectionObserver(
		(entries) => {
			if (!entries.some((e) => e.isIntersecting)) return;
			io.disconnect();
			const preload = [
				MEALS.comida.golden,
				MEALS.comida.evening,
				MEALS.desayuno.wide,
				MEALS.cena.wide,
				MEALS.musculo.wide,
				MEALS.hormonal.wide,
				FOCUSES.proteina.macro,
				FOCUSES.carbohidrato.macro,
				FOCUSES.grasa.macro,
			].filter((src): src is string => Boolean(src));
			for (const src of preload) {
				const img = new Image();
				img.decoding = "async";
				img.src = src;
			}
		},
		{ rootMargin: "400px 0px" },
	);
	io.observe(root);

	layoutStage();
	updateLightFromScroll();
	syncUi();
	void showMeal("cut");

	cleanupCurrent = () => {
		if (scrollRaf) cancelAnimationFrame(scrollRaf);
		ro.disconnect();
		io.disconnect();
		for (const b of mealButtons) b.removeEventListener("click", onMealClick);
		for (const b of spotBtns) b.removeEventListener("click", onSpotClick);
		for (const b of backBtns) b.removeEventListener("click", onBack);
		for (const b of prevBtns) b.removeEventListener("click", onPrev);
		for (const b of nextBtns) b.removeEventListener("click", onNext);
		openMacroBtn?.removeEventListener("click", onOpenMacro);
		window.removeEventListener("keydown", onKeyDown);
		window.removeEventListener("scroll", onScroll);
	};
}
