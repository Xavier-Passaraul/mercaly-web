// Partes comunes de las páginas de cuenta (sin librerías). Todo texto del servidor se pone con textContent, nunca como HTML.
import { Auth, AuthError } from "./auth.js";
import { AUTH_TEXT } from "./messages.js";

// Nadie puede mostrar estas páginas dentro de otra (contra trampas de clics). La página arranca oculta.
if (window.top !== window.self) {
  try { window.top.location = window.self.location.href } catch { /* sigue oculta */ }
} else document.body.classList.remove("mg-hide");

export const auth = new Auth();
export const $ = (id) => document.getElementById(id);
export const page = (name) => new URL(name, location.href).href;
export const go = (name) => location.replace(page(name));
export const textOf = (e) => (e instanceof AuthError ? AUTH_TEXT[e.problem] : AUTH_TEXT.server);
export function show(el, text, bad = true) {
  el.textContent = text;
  el.className = bad ? "err" : "ok";
  el.hidden = !text;
}
/** Botón ocupado mientras corre fn. */
export async function busy(btn, label, fn) {
  if (btn.disabled) return;
  const old = btn.textContent;
  btn.disabled = true;
  btn.textContent = label;
  try { await fn() } finally { btn.disabled = false; btn.textContent = old }
}
/** Casilla «Mostrar contraseña». */
export function toggler(boxId, ...inputIds) {
  $(boxId)?.addEventListener("change", (e) => inputIds.forEach((i) => ($(i).type = e.target.checked ? "text" : "password")));
}
/** Espera creciente tras intentos fallidos (además del límite del servidor). */
export const backoff = (fails) => (fails < 3 ? 0 : Math.min(60, 2 ** (fails - 2)) * 1000);
