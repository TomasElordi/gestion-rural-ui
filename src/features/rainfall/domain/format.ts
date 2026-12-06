// Helpers de formato para lluvias y clima (puros, sin dependencias de UI).

const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const WEEKDAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/** "2026-12-05" → "05/12/2026" */
export function formatDay(date: string): string {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

/** "2026-12-05" → "Sáb 5" */
export function formatWeekday(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()}`;
}

/** "2026-12" → "Dic" */
export function formatMonth(month: string): string {
  return MONTHS[Number(month.slice(5, 7)) - 1] ?? month;
}

export function formatMm(mm: number | null | undefined): string {
  if (mm === null || mm === undefined) return "–";
  return `${mm.toLocaleString("es-AR", { maximumFractionDigits: 1 })} mm`;
}

/** Hoy en Argentina, YYYY-MM-DD (para el valor por defecto del formulario). */
export function todayInArgentina(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function daysSinceLabel(days: number | null): string {
  if (days === null) return "Sin lluvias cargadas";
  if (days === 0) return "Hoy";
  if (days === 1) return "Ayer";
  return `Hace ${days} días`;
}
