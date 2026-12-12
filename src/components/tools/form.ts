/** Editorial stone Input, Label, and Submit button classes for all 11 calculators. */
export const inputClass =
	"flex h-11 w-full rounded-xl border border-[#DFD5C9] bg-[#F8F4EE] px-3.5 py-2 text-sm text-[#1C1615] transition-colors placeholder:text-[#968A82] focus-visible:border-[#C54B5B]/60 focus-visible:bg-[#FCFBF9] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#C54B5B]/15 disabled:cursor-not-allowed disabled:opacity-50";

export const labelClass = "text-xs font-medium tracking-[0.02em] text-[#463D39]";

/** The calculators' submit button (Nutralech rose pill matching Board S3). */
export const calcButtonClass =
	"inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#C54B5B] px-6 py-2 text-sm font-medium text-[#FAF7F2] shadow-[0_14px_28px_-14px_rgba(197,75,91,0.58)] transition-colors hover:bg-[#AD3E4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C54B5B] disabled:pointer-events-none disabled:opacity-50";

/** Activity levels, as the calorie, hydration and macro calculators list them. */
export const ACTIVITY_OPTIONS = [
	{ value: "sedentary", label: "Sedentario: poco o ningún ejercicio" },
	{ value: "lightlyActive", label: "Ligeramente Activo: ejercicio ligero 1-3 días/semana" },
	{ value: "moderatelyActive", label: "Moderadamente Activo: ejercicio moderado 3-5 días/semana" },
	{ value: "active", label: "Activo: ejercicio duro 6-7 días/semana" },
	{ value: "veryActive", label: "Muy Activo: ejercicio muy duro o trabajo físico diario" },
];

/** Weight goals, as the calorie and protein calculators list them. */
export const GOAL_OPTIONS = [
	{ value: "loseExtreme", label: "Pérdida Rápida: déficit de 500 calorías" },
	{ value: "loseMild", label: "Pérdida Gradual: déficit de 250 calorías" },
	{ value: "maintain", label: "Mantener Peso: sin cambios en calorías" },
	{ value: "gainMild", label: "Aumento Gradual: superávit de 250 calorías" },
	{ value: "gainExtreme", label: "Aumento Rápido: superávit de 500 calorías" },
];
