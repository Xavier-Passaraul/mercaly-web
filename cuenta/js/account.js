// Generado desde merkalygo-web/src/lib (TypeScript con pruebas). Editar allá y volver a generar.
const str = (v) => typeof v === "string" ? v : "";
const strOrNull = (v) => typeof v === "string" && v ? v : null;
function parseAccount(raw) {
  if (!raw || typeof raw !== "object") return null;
  const r = raw;
  const l = r.licencia && typeof r.licencia === "object" ? r.licencia : null;
  return {
    email: str(r.email),
    confirmado: r.confirmado === true,
    licencia: l ? {
      clave: str(l.clave),
      plan: str(l.plan),
      estado: str(l.estado),
      pagadaHasta: strOrNull(l.pagada_hasta),
      equiposMax: typeof l.equipos_max === "number" ? l.equipos_max : 1,
      equipos: (Array.isArray(l.equipos) ? l.equipos : []).flatMap((e) => {
        if (!e || typeof e !== "object") return [];
        const d = e;
        const id = str(d.id);
        return id ? [{ id, nombre: str(d.nombre) || "Equipo sin nombre", version: str(d.version), vistoEn: strOrNull(d.visto_en), activadoEn: strOrNull(d.activado_en) }] : [];
      })
    } : null
  };
}
function daysLeft(until, now = Date.now()) {
  if (!until) return null;
  const t = Date.parse(until);
  if (Number.isNaN(t)) return null;
  return Math.max(0, Math.ceil((t - now) / 864e5));
}
function maskKey(k) {
  if (k.length <= 4) return "\u2022\u2022\u2022\u2022";
  return k.slice(0, -4).replace(/[A-Za-z0-9]/g, "\u2022") + k.slice(-4);
}
function statusText(l, now = Date.now()) {
  const d = daysLeft(l.pagadaHasta, now);
  if (l.estado !== "activa") return { text: l.estado === "suspendida" ? "Suspendida" : "Inactiva", bad: true };
  if (d === 0) return { text: l.plan === "prueba" ? "Prueba vencida" : "Vencida", bad: true };
  return { text: l.plan === "prueba" ? "Prueba activa" : "Activa", bad: false };
}
const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" }) : "\u2014";
export {
  daysLeft,
  fmtDate,
  maskKey,
  parseAccount,
  statusText
};
