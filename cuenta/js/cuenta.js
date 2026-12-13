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

const ICON = {
  pc: '<rect x="3" y="4" width="18" height="12" rx="2.5"/><path d="M8 20h8M12 16v4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
  dl: '<path d="M12 3v12M7 11l5 5 5-5M4 20h16"/>',
  help: '<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.5A8 8 0 1121 12z"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
};
const WA = "https://wa.me/5493534218870?text=";
function head(icon, label) {
  const h = el("div", "ch");
  const s = el("span", "ic g");
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[icon]}</svg>`;
  h.append(s, el("div", "label", label));
  return h;
}
function linkCard(icon, label, title, sub, go, href) {
  const a = el("a", "card link");
  a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer";
  a.append(head(icon, label), el("strong", "lt", title), el("p", "small", sub), el("div", "go", go));
  return a;
}
const extras = () => [
  linkCard("dl", "Programa", "Pedí el instalador", "Para Windows", "Pedir por WhatsApp →", WA + encodeURIComponent("Hola, quiero el instalador de MerkalyGo.")),
  linkCard("help", "Ayuda", "Hablá con nosotros", "Lunes a sábado, 8 a 22 h", "WhatsApp →", WA + encodeURIComponent("Hola, necesito ayuda con mi cuenta de MerkalyGo."))
];

function trialView(acc) {
  const g = el("div", "bento");
  const c = el("div", "card hero solo");
  c.append(el("div", "label", "Prueba gratis"), el("h2", "", "Empezá tu prueba gratis"), el("p", "", `${TRIAL_DAYS} días con todas las funciones. Después elegís si suscribirte.`));
  if (!acc.confirmado) c.append(el("p", "small", "Primero confirmá tu correo con el enlace que te mandamos."));
  const b = button("Empezar prueba", "", () => void act("iniciar_prueba_cuenta", {}, "¡Listo! Tu prueba está activa."));
  b.disabled = !acc.confirmado;
  c.append(b);
  const [dl, help] = extras();
  g.append(c, dl, help);
  return g;
}

function licenseView(l) {
  const st = statusText(l);
  const days = daysLeft(l.pagadaHasta);
  const trial = l.plan === "prueba";
  const g = el("div", "bento");

  const c1 = el("div", "card hero");
  const pill = el("div", `pill${st.bad ? " bad" : ""}`, st.text);
  pill.style.marginTop = "12px";
  const hn = el("div", "hn");
  const cap = el("p");
  cap.append(trial ? "días de prueba" : "días de servicio", document.createElement("br"), `restantes · ${trial ? "vence" : "pagada hasta"} el`, document.createElement("br"), fmtDate(l.pagadaHasta));
  hn.append(el("div", "big", days ?? "—"), cap);
  const bar = el("div", "bar"), fill = document.createElement("i");
  fill.style.width = `${Math.max(0, Math.min(100, ((days ?? 0) / (trial ? TRIAL_DAYS : 30)) * 100))}%`;
  bar.append(fill);
  const m = el("div", "mt");
  m.append(hn, bar);
  c1.append(el("div", "label", "Estado"), pill, m);

  const c2 = el("div", "card");
  const dots = el("div", "dots mt");
  for (let i = 0; i < l.equiposMax; i++) dots.append(el("i", i < l.equipos.length ? "on" : ""));
  c2.append(head("pc", "Equipos"), el("div", "big", `${l.equipos.length} / ${l.equiposMax}`), dots);

  const c3 = el("div", "card");
  c3.append(head("star", "Plan"), el("div", "big plan", trial ? "Prueba" : l.plan.charAt(0).toUpperCase() + l.plan.slice(1)));
  if (trial) {
    const a = el("a", "btn btn-sm", "Elegir plan");
    a.href = "precios.html";
    const w = el("div", "mt");
    w.append(a);
    c3.append(w);
  }

  const c4 = el("div", "card wide");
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
  c4.append(head("key", "Clave de licencia"), key, cta,
    el("p", "small", "En el programa elegí «Entrar con mi cuenta» y no vas a necesitar escribirla. No la compartas: quien la tenga puede usar tus equipos."));

  const c5 = el("div", "card full");
  c5.append(head("pc", "Equipos activados"));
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
  const [dl, help] = extras();
  g.append(c1, c2, c3, c4, dl, help, c5);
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
