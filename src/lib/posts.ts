import { getCollection } from "astro:content";

/** DD/MM/YYYY → midnight UTC, so the build machine's time zone never shifts the date. */
export function parsePostDate(value: string): Date {
	const [day, month, year] = value.split("/").map((n) => Number.parseInt(n, 10));
	return new Date(Date.UTC(year, month - 1, day));
}

export const formatPostDate = (value: string) =>
	parsePostDate(value).toLocaleDateString("es-MX", {
		year: "numeric",
		month: "long",
		day: "numeric",
		timeZone: "UTC",
	});

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Estimate Spanish editorial reading time from raw MDX body. */
export function readingMinutes(body: string | undefined): number {
	if (!body) return 4;
	const clean = body
		.replace(/```[\s\S]*?```/g, " ")
		.replace(/[#>*_`[\]()\-|]/g, " ")
		.trim();
	const words = clean ? clean.split(/\s+/).length : 0;
	return Math.max(3, Math.round(words / 220));
}

export interface PostVisual {
	src: string;
	alt: string;
}

const EDITORIAL_VISUALS: Record<string, PostVisual> = {
	hydration: {
		src: "/images/sections/blog-hero-still-life.webp",
		alt: "Jarra de vidrio con agua mineral y cítricos junto a sal marina, menta y cuaderno de lino sobre travertino",
	},
	mindful: {
		src: "/images/sections/blog-cat-mindful.webp",
		alt: "Tazón artesanal de yogurt griego con higos frescos, moras, almendras y taza de té herbal sobre piedra natural",
	},
	science: {
		src: "/images/sections/blog-cat-science.webp",
		alt: "Aguacate, aceite de oliva, granos integrales, semillas de chía, libro de lino y cucharas medidoras de latón",
	},
	journal: {
		src: "/images/sections/faq-still-life.webp",
		alt: "Cuaderno editorial de lino, pluma de latón y rama de olivo en cuenco de cerámica bajo luz natural",
	},
	tools: {
		src: "/images/sections/tools-studio-still-life.webp",
		alt: "Cuencos cerámicos con avena, frutos rojos, nueces, hojas verdes y báscula escultórica en piedra travertino",
	},
	plan: {
		src: "/images/contact-editorial.webp",
		alt: "Cuaderno abierto, té herbal e higos frescos sobre mesa de piedra cálida con sombras suaves",
	},
	guide: {
		src: "/images/sections/step-02-plan.webp",
		alt: "Guía editorial de nutrición abierta junto a higos frescos sobre piedra natural bajo luz de mañana",
	},
};

/** Deterministically map each article to a cohesive sunlit editorial cover photo based on its topic. */
export function postCoverVisual(slug: string, categories: string[] = []): PostVisual {
	const text = `${slug} ${categories.join(" ")}`.toLowerCase();
	if (/electrolit|hidrat|suplement/.test(text)) return EDITORIAL_VISUALS.hydration;
	if (/diario|reflexi|ozempic/.test(text)) return EDITORIAL_VISUALS.journal;
	if (slug.includes("etiqueta")) return EDITORIAL_VISUALS.guide;
	if (/ansiedad|restricci|atrac|intuitiv|inuitiv|emocion|psicolog|mente/.test(text)) {
		return slug.includes("restricci") || slug.includes("mente")
			? EDITORIAL_VISUALS.plan
			: EDITORIAL_VISUALS.mindful;
	}
	if (/prote|macro|metabol|suficiente|gluc/.test(text)) return EDITORIAL_VISUALS.tools;
	if (/azucar|azúcar|mito|redes/.test(text)) return EDITORIAL_VISUALS.science;
	return EDITORIAL_VISUALS.science;
}

/** Normalize titles to detect duplicate opening H2 headings inside legacy MDX bodies. */
export function normalizeHeading(value: string): string {
	return value
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, " ")
		.trim();
}

/** Every post, newest first. */
export async function getPosts() {
	const posts = await getCollection("posts");
	return posts.sort(
		(a, b) =>
			parsePostDate(b.data.publishDate).getTime() - parsePostDate(a.data.publishDate).getTime()
	);
}
