/**
 * WebGL2 2.5D depth-map parallax + surface-normal specular glint + seamless day/evening
 * transition for Nutralech's full-bleed opening editorial table.
 *
 * Uses four 1:1 pixel-registered passes generated with Nano Banana 3:
 *   - hero-day.webp     (morning sunlit travertine table)
 *   - hero-evening.webp (pixel-locked candlelit evening twin)
 *   - hero-depth.png    (monocular depth map: white near -> black far)
 *   - hero-normals.webp (camera-space 3D surface normals)
 *
 * Respects prefers-reduced-motion, pauses when scrolled offscreen, and cleans up on
 * Astro ClientRouter swaps (`astro:before-swap`).
 */

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 v_uv;
void main() {
  vec2 p = POS[gl_VertexID];
  v_uv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 v_uv;
out vec4 fragColor;

uniform sampler2D u_day;
uniform sampler2D u_evening;
uniform sampler2D u_depth;
uniform sampler2D u_normals;

uniform vec2 u_resolution;
uniform vec2 u_imgSize;
uniform vec2 u_pointer;     // smoothed -1..1
uniform float u_scroll;     // 0..1 hero scroll progress
uniform float u_night;      // 0 = morning, 1 = candlelit evening
uniform float u_focusX;     // horizontal anchor shift (0.5 desktop, shifted right on narrow mobile)
uniform float u_strength;   // parallax displacement strength (0 under reduced motion)

vec2 coverUv(vec2 screenUv) {
  float viewAspect = u_resolution.x / max(u_resolution.y, 1.0);
  float imgAspect = u_imgSize.x / max(u_imgSize.y, 1.0);
  vec2 uv = vec2(screenUv.x, 1.0 - screenUv.y);
  if (viewAspect > imgAspect) {
    float scale = imgAspect / viewAspect;
    uv.y = (uv.y - 0.5) * scale + 0.5;
  } else {
    float scale = viewAspect / imgAspect;
    uv.x = (uv.x - u_focusX) * scale + u_focusX;
  }
  // Slight overscan (3.6%) so 2.5D depth parallax never exposes clamped edges.
  return (uv - 0.5) / 1.036 + 0.5;
}

void main() {
  vec2 baseUv = coverUv(v_uv);

  // Two-step depth-map ray refinement for clean foreground edges around glass, figs, and leaves.
  float d0 = texture(u_depth, clamp(baseUv, 0.002, 0.998)).r;
  vec2 shift = vec2(
    u_pointer.x * 0.0155,
    u_pointer.y * 0.0105 + u_scroll * 0.018
  ) * u_strength;

  vec2 uv1 = baseUv - shift * (d0 - 0.34);
  float d1 = texture(u_depth, clamp(uv1, 0.002, 0.998)).r;
  float depth = mix(d0, d1, 0.6);
  vec2 uv = clamp(baseUv - shift * (depth - 0.34), 0.001, 0.999);

  vec3 dayCol = texture(u_day, uv).rgb;
  vec3 eveCol = texture(u_evening, uv).rgb;
  vec3 col = mix(dayCol, eveCol, u_night);

  // Physical surface-normal specular glint tracking cursor across glass, brass pen, fruit & glaze.
  if (u_strength > 0.01) {
    vec3 nTex = texture(u_normals, uv).rgb * 2.0 - 1.0;
    vec3 N = normalize(vec3(nTex.x, nTex.y, max(0.15, nTex.z)));
    vec3 L = normalize(vec3(u_pointer.x * 0.85 + 0.25, -u_pointer.y * 0.65 + 0.3, 1.15));
    vec3 V = vec3(0.0, 0.0, 1.0);
    vec3 H = normalize(L + V);

    float specTight = pow(max(dot(N, H), 0.0), 42.0);
    float specBroad = pow(max(dot(N, H), 0.0), 12.0);
    // Concentrate specular shimmer on foreground tactile objects & keep far plaster wall matte.
    float fgMask = smoothstep(0.16, 0.52, depth) * smoothstep(0.28, 0.62, uv.x);
    vec3 glintTint = mix(vec3(1.0, 0.96, 0.89), vec3(1.0, 0.78, 0.46), u_night);
    float glintAmp = mix(0.075, 0.145, u_night);
    col += glintTint * (specTight * glintAmp + specBroad * glintAmp * 0.22) * fgMask;
  }

  fragColor = vec4(col, 1.0);
}
`;

function compile(
	gl: WebGL2RenderingContext,
	type: number,
	src: string,
): WebGLShader | null {
	const sh = gl.createShader(type);
	if (!sh) return null;
	gl.shaderSource(sh, src);
	gl.compileShader(sh);
	if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
		gl.deleteShader(sh);
		return null;
	}
	return sh;
}

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.decoding = "async";
		img.crossOrigin = "anonymous";
		img.onload = () => resolve(img);
		img.onerror = reject;
		img.src = src;
	});
}

function createTexture(
	gl: WebGL2RenderingContext,
	unit: number,
	img: HTMLImageElement,
): WebGLTexture | null {
	const tex = gl.createTexture();
	if (!tex) return null;
	gl.activeTexture(gl.TEXTURE0 + unit);
	gl.bindTexture(gl.TEXTURE_2D, tex);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
	return tex;
}

let cleanupCurrent: (() => void) | undefined;

export function initHeroStage(): void {
	cleanupCurrent?.();
	cleanupCurrent = undefined;

	const section = document.querySelector<HTMLElement>("[data-hero-stage]");
	if (!section) return;

	const canvas = section.querySelector<HTMLCanvasElement>("[data-hero-canvas]");
	const fallbackNight = section.querySelector<HTMLImageElement>(
		"[data-hero-fallback-night]",
	);

	const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const coarsePointer = matchMedia("(pointer: coarse)").matches;

	let targetNight = reducedMotion ? 1 : 0;
	let currentNight = targetNight;

	const syncThemeAttr = (nightVal: number) => {
		const mode = nightVal >= 0.48 ? "evening" : "day";
		if (section.dataset.heroTheme !== mode) {
			section.dataset.heroTheme = mode;
		}
		if (fallbackNight) {
			fallbackNight.style.opacity = nightVal.toFixed(3);
		}
	};

	const computeScrollNight = () => {
		const rect = section.getBoundingClientRect();
		const vh = window.innerHeight || 900;
		// Enters in bright sunlit travertine matching the light section above, then glides
		// continuously into warm candlelit evening as the section enters the reading zone.
		const startTop = vh * 0.56;
		const endTop = vh * 0.1;
		const t = Math.min(
			1,
			Math.max(0, (startTop - rect.top) / Math.max(startTop - endTop, 1)),
		);
		return t * t * (3 - 2 * t);
	};

	if (!canvas || reducedMotion) {
		syncThemeAttr(1);
		return;
	}

	const gl = canvas.getContext("webgl2", {
		alpha: false,
		antialias: false,
		depth: false,
		stencil: false,
		powerPreference: "high-performance",
	});
	if (!gl) {
		const onFallbackScroll = () => syncThemeAttr(computeScrollNight());
		window.addEventListener("scroll", onFallbackScroll, { passive: true });
		onFallbackScroll();
		cleanupCurrent = () =>
			window.removeEventListener("scroll", onFallbackScroll);
		return;
	}

	const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
	const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
	if (!vs || !fs) {
		syncThemeAttr(1);
		return;
	}
	const program = gl.createProgram();
	if (!program) return;
	gl.attachShader(program, vs);
	gl.attachShader(program, fs);
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
	gl.useProgram(program);

	const loc = {
		day: gl.getUniformLocation(program, "u_day"),
		evening: gl.getUniformLocation(program, "u_evening"),
		depth: gl.getUniformLocation(program, "u_depth"),
		normals: gl.getUniformLocation(program, "u_normals"),
		resolution: gl.getUniformLocation(program, "u_resolution"),
		imgSize: gl.getUniformLocation(program, "u_imgSize"),
		pointer: gl.getUniformLocation(program, "u_pointer"),
		scroll: gl.getUniformLocation(program, "u_scroll"),
		night: gl.getUniformLocation(program, "u_night"),
		focusX: gl.getUniformLocation(program, "u_focusX"),
		strength: gl.getUniformLocation(program, "u_strength"),
	};

	gl.uniform1i(loc.day, 0);
	gl.uniform1i(loc.evening, 1);
	gl.uniform1i(loc.depth, 2);
	gl.uniform1i(loc.normals, 3);

	let disposed = false;
	let ready = false;
	let inView = true;
	let rafId = 0;

	let targetX = 0;
	let targetY = 0;
	let curX = 0;
	let curY = 0;
	let scrollP = 0;
	let imgW = 2560;
	let imgH = 1440;

	const resize = () => {
		const rect = section.getBoundingClientRect();
		const dpr = Math.min(window.devicePixelRatio || 1, 2);
		const w = Math.max(1, Math.round(rect.width * dpr));
		const h = Math.max(1, Math.round(rect.height * dpr));
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
			gl.viewport(0, 0, w, h);
		}
	};

	const updateScroll = () => {
		const rect = section.getBoundingClientRect();
		scrollP = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
		targetNight = computeScrollNight();
		syncThemeAttr(targetNight);
	};

	const onPointerMove = (e: PointerEvent) => {
		if (coarsePointer) return;
		const rect = section.getBoundingClientRect();
		const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
		const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
		targetX = Math.max(-1, Math.min(1, nx));
		targetY = Math.max(-1, Math.min(1, ny));
	};

	const onPointerLeave = () => {
		targetX = 0;
		targetY = 0;
	};

	const render = () => {
		if (disposed || !ready || !inView) {
			rafId = 0;
			return;
		}
		curX += (targetX - curX) * 0.065;
		curY += (targetY - curY) * 0.065;
		currentNight += (targetNight - currentNight) * 0.095;
		if (Math.abs(targetNight - currentNight) < 0.001) {
			currentNight = targetNight;
		}

		const isNarrow = canvas.clientWidth < 768;
		gl.uniform2f(loc.resolution, canvas.width, canvas.height);
		gl.uniform2f(loc.imgSize, imgW, imgH);
		gl.uniform2f(loc.pointer, curX, curY);
		gl.uniform1f(loc.scroll, scrollP);
		gl.uniform1f(loc.night, currentNight);
		gl.uniform1f(loc.focusX, isNarrow ? 0.72 : 0.5);
		gl.uniform1f(loc.strength, coarsePointer ? 0.35 : 1.0);
		gl.drawArrays(gl.TRIANGLES, 0, 3);

		rafId = requestAnimationFrame(render);
	};

	const startLoop = () => {
		if (!rafId && ready && inView && !disposed) {
			rafId = requestAnimationFrame(render);
		}
	};

	const ro = new ResizeObserver(() => {
		resize();
		if (ready) render();
	});
	ro.observe(section);

	const io = new IntersectionObserver(
		(entries) => {
			inView = entries.some((e) => e.isIntersecting);
			if (inView) startLoop();
		},
		{ rootMargin: "120px 0px" },
	);
	io.observe(section);

	window.addEventListener("pointermove", onPointerMove, { passive: true });
	section.addEventListener("pointerleave", onPointerLeave, { passive: true });
	window.addEventListener("scroll", updateScroll, { passive: true });
	resize();
	updateScroll();

	const textures: WebGLTexture[] = [];
	Promise.all([
		loadImage("/images/hero/hero-day.webp"),
		loadImage("/images/hero/hero-evening.webp"),
		loadImage("/images/hero/hero-depth.png"),
		loadImage("/images/hero/hero-normals.webp"),
	])
		.then(([dayImg, eveImg, depthImg, normImg]) => {
			if (disposed) return;
			imgW = dayImg.naturalWidth || 2560;
			imgH = dayImg.naturalHeight || 1440;
			const t0 = createTexture(gl, 0, dayImg);
			const t1 = createTexture(gl, 1, eveImg);
			const t2 = createTexture(gl, 2, depthImg);
			const t3 = createTexture(gl, 3, normImg);
			for (const t of [t0, t1, t2, t3]) if (t) textures.push(t);
			ready = true;
			resize();
			startLoop();
			canvas.style.opacity = "1";
		})
		.catch(() => {
			// Fallback static images remain visible.
		});

	cleanupCurrent = () => {
		disposed = true;
		if (rafId) cancelAnimationFrame(rafId);
		ro.disconnect();
		io.disconnect();
		window.removeEventListener("pointermove", onPointerMove);
		section.removeEventListener("pointerleave", onPointerLeave);
		window.removeEventListener("scroll", updateScroll);
		for (const t of textures) gl.deleteTexture(t);
		gl.deleteProgram(program);
		gl.deleteShader(vs);
		gl.deleteShader(fs);
	};
}
