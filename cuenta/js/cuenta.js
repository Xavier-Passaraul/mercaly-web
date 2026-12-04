import { AuthError, parseAuthFragment } from "./auth.js";
import { daysLeft, fmtDate, maskKey, parseAccount, statusText } from "./account.js";
import { $, auth, go, show, textOf } from "./comun.js";
import { TRIAL_DAYS } from "./config.js";
import { RPC_TEXT } from "./messages.js";

const IDLE_MS = 15 * 60_000;
const REVEAL_MS = 30_000;
const msg = $("a-msg");
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = String(text); return n };
const button = (text, cls, onClick) => { const b = el("button", `btn btn-sm ${cls}`, text); b.type = "button"; b.addEventListener("click", onClick); return b };

async function out() {
  await auth.signOut();
  go("entrar.html");
}
function fail(e) {
  if (e instanceof AuthError && e.problem === "expired") return go("entrar.html");
  show(msg, textOf(e));
}

let working = false;
async function act(name, args, okText) {
  if (working) return;
  working = true;
  show(msg, "");
  try {
    const r = await auth.rpc(name, args);
    show(msg, r.ok ? okText : RPC_TEXT[r.reason] ?? RPC_TEXT.server, !r.ok);
    await load();
  } catch (e) { fail(e) } finally { working = false }
}

async function load() {
  let acc;
  try {
    const r = await auth.rpc("mi_cuenta");
    acc = r.ok ? parseAccount(r.data) : null;
    if (!acc) throw new AuthError("server");
  } catch (e) { return fail(e) }
  $("a-loading").hidden = true;
  $("a-email").textContent = acc.email;
  const root = $("a-body");
  root.replaceChildren(acc.licencia ? licenseView(acc.licencia) : trialView(acc));
}

function trialView(acc) {
  const c = el("div", "card");
  c.append(el("h2", "", "Empezá tu prueba gratis"), el("p", "", `${TRIAL_DAYS} días con todas las funciones. Después elegís si suscribirte.`));
  if (!acc.confirmado) c.append(el("p", "err", "Primero confirmá tu correo con el enlace que te mandamos."));
  const b = button("Empezar prueba", "", () => void act("iniciar_prueba_cuenta", {}, "¡Listo! Tu prueba está activa."));
  b.classList.remove("btn-sm");
  b.disabled = !acc.confirmado;
  c.append(b);
  return c;
}

function licenseView(l) {
  const st = statusText(l);
  const days = daysLeft(l.pagadaHasta);
  const trial = l.plan === "prueba";
  const g = el("div", "bento");

  const c1 = el("div", "card");
  c1.append(el("div", "label", "Estado"), el("div", `badge${st.bad ? " bad" : ""}`, st.text), el("p", "", trial ? "Plan de prueba" : `Plan ${l.plan}`));
  const c2 = el("div", "card");
  c2.append(el("div", "label", trial ? "Días de prueba" : "Pagada hasta"), el("div", "big", trial ? days ?? "—" : fmtDate(l.pagadaHasta)),
    el("p", "", trial ? `Vence el ${fmtDate(l.pagadaHasta)}` : days !== null ? `Quedan ${days} días` : ""));
  const c3 = el("div", "card");
  c3.append(el("div", "label", "Equipos"), el("div", "big", `${l.equipos.length} / ${l.equiposMax}`), el("p", "", "PCs usando esta licencia"));

  const c4 = el("div", "card span3");
  const key = el("div", "key", maskKey(l.clave));
  key.setAttribute("aria-live", "polite");
  let timer = 0;
  const reveal = button("Mostrar", "btn-ghost", () => {
    const showing = reveal.textContent === "Ocultar";
    key.textContent = showing ? maskKey(l.clave) : l.clave;
    reveal.textContent = showing ? "Mostrar" : "Ocultar";
    clearTimeout(timer);
    if (!showing) timer = setTimeout(() => { key.textContent = maskKey(l.clave); reveal.textContent = "Mostrar" }, REVEAL_MS);
  });
  const copy = button("Copiar", "btn-ghost", () => navigator.clipboard.writeText(l.clave).then(() => show(msg, "Clave copiada.", false), () => show(msg, "No se pudo copiar. Mostrala y copiala a mano.")));
  const cta = el("div", "cta");
  cta.append(reveal, copy);
  c4.append(el("div", "label", "Clave de licencia"), key, cta,
    el("p", "small", "En el programa elegí «Entrar con mi cuenta» y no vas a necesitar escribirla. No la compartas: quien la tenga puede usar tus equipos."));

  const c5 = el("div", "card span3");
  c5.append(el("div", "label", "Equipos activados"));
  if (l.equipos.length === 0) c5.append(el("p", "", "Todavía no activaste ninguna PC. Descargá el programa e instalalo."));
  for (const d of l.equipos) {
    const row = el("div", "row");
    const info = el("div");
    info.append(el("strong", "", d.nombre), el("div", "small", `${d.version ? `v${d.version} · ` : ""}Visto ${fmtDate(d.vistoEn)}`));
    const actions = el("div", "cta");
    const ask = button("Liberar", "btn-ghost", () => {
      const yes = button("Sí, liberar", "btn-danger", () => void act("liberar_equipo", { p_equipo: d.id }, "Equipo liberado. Ya podés activar otra PC."));
      const no = button("No", "btn-ghost", () => actions.replaceChildren(ask));
      actions.replaceChildren(yes, no);
    });
    actions.append(ask);
    row.append(info, actions);
    c5.append(row);
  }
  c5.append(el("p", "small", "Liberá un equipo si cambiaste de PC. Máximo 3 por mes."));
  g.append(c1, c2, c3, c4, c5);
  return g;
}

// Cierre por inactividad.
let idle = setTimeout(out, IDLE_MS);
for (const ev of ["pointerdown", "keydown", "scroll"]) window.addEventListener(ev, () => { clearTimeout(idle); idle = setTimeout(out, IDLE_MS) }, { passive: true });
$("a-out").addEventListener("click", () => void out());

// Llega del enlace de confirmación (#access_token…&type=signup) o con la sesión de la pestaña.
(async () => {
  const f = parseAuthFragment(location.hash);
  if (location.hash) history.replaceState(null, "", location.pathname);
  if (f && !("error" in f)) await auth.fromFragment(f).catch(() => null);
  if (!auth.current() && !(await auth.resume())) return go("entrar.html");
  await load();
})();
