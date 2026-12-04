// Generado desde merkalygo-web/src/lib (TypeScript con pruebas). Editar allá y volver a generar.
import { CLOUD_ANON_KEY, CLOUD_URL } from "./config.js";
class AuthError extends Error {
  constructor(problem, code = "") {
    super(problem);
    this.problem = problem;
    this.code = code;
  }
  problem;
  code;
}
const REFRESH_KEY = "mg.r";
async function call(fetchFn, path, init = {}) {
  let res;
  try {
    res = await fetchFn(`${CLOUD_URL}${path}`, {
      method: init.method ?? "GET",
      headers: { apikey: CLOUD_ANON_KEY, Authorization: `Bearer ${init.token ?? CLOUD_ANON_KEY}`, ...init.body === void 0 ? {} : { "Content-Type": "application/json" } },
      body: init.body === void 0 ? void 0 : JSON.stringify(init.body),
      credentials: "omit",
      referrerPolicy: "no-referrer"
    });
  } catch {
    throw new AuthError("offline");
  }
  const text = await res.text().catch(() => "");
  let data = null;
  try {
    const parsed = text ? JSON.parse(text) : null;
    data = parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    data = null;
  }
  return { status: res.status, data };
}
function problemOf(status, data) {
  const code = String(data?.error_code ?? data?.code ?? data?.error ?? "");
  if (status === 429 || code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "rate_limited";
  if (code === "email_not_confirmed") return "email_not_confirmed";
  if (code === "weak_password") return "weak_password";
  if (status === 400 || status === 401 || status === 422 || code === "invalid_credentials" || code === "invalid_grant") return status === 401 ? "expired" : "invalid_credentials";
  return "server";
}
function toSession(data, now) {
  const user = data?.user;
  if (!data || typeof data.access_token !== "string" || typeof data.refresh_token !== "string") throw new AuthError("server");
  return { accessToken: data.access_token, refreshToken: data.refresh_token, expiresAt: now + (typeof data.expires_in === "number" ? data.expires_in : 3600) * 1e3, email: typeof user?.email === "string" ? user.email : "" };
}
function parseAuthFragment(hash) {
  if (!hash || hash.length < 2) return null;
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  if (p.get("error")) return { error: p.get("error_code") || p.get("error") || "error" };
  const a = p.get("access_token");
  const r = p.get("refresh_token");
  if (!a || !r) return null;
  return { accessToken: a, refreshToken: r, type: p.get("type") ?? "", expiresIn: Number(p.get("expires_in")) || 3600 };
}
class Auth {
  constructor(fetchFn = (...a) => fetch(...a), now = Date.now, store = safeSession()) {
    this.fetchFn = fetchFn;
    this.now = now;
    this.store = store;
  }
  fetchFn;
  now;
  store;
  session = null;
  current() {
    return this.session;
  }
  keep(s) {
    this.session = s;
    try {
      if (s) this.store?.setItem(REFRESH_KEY, s.refreshToken);
      else this.store?.removeItem(REFRESH_KEY);
    } catch {
    }
    return s;
  }
  /** Respuesta siempre igual exista o no el correo: «revisá tu correo». */
  async signUp(email, password, redirectTo) {
    const r = await call(this.fetchFn, `/auth/v1/signup?redirect_to=${encodeURIComponent(redirectTo)}`, { method: "POST", body: { email, password } });
    if (r.status >= 200 && r.status < 300) return;
    const p = problemOf(r.status, r.data);
    if (String(r.data?.error_code ?? r.data?.code ?? "") === "user_already_exists") return;
    throw new AuthError(p === "invalid_credentials" ? "server" : p);
  }
  async signIn(email, password) {
    const r = await call(this.fetchFn, "/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });
    if (r.status !== 200) throw new AuthError(problemOf(r.status, r.data));
    return this.keep(toSession(r.data, this.now()));
  }
  /** Retoma la sesión de la pestaña (si la hay). */
  async resume() {
    let token = null;
    try {
      token = this.store?.getItem(REFRESH_KEY) ?? null;
    } catch {
      token = null;
    }
    if (!token) return null;
    try {
      return await this.refresh(token);
    } catch {
      this.keep(null);
      return null;
    }
  }
  async refresh(token = this.session?.refreshToken) {
    if (!token) throw new AuthError("expired");
    const r = await call(this.fetchFn, "/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: token } });
    if (r.status !== 200) {
      this.keep(null);
      throw new AuthError("expired");
    }
    return this.keep(toSession(r.data, this.now()));
  }
  /** Entra con los tokens del enlace del correo (confirmación o recuperación). */
  async fromFragment(f) {
    const r = await call(this.fetchFn, "/auth/v1/user", { token: f.accessToken });
    if (r.status !== 200) throw new AuthError("expired");
    const email = typeof r.data?.email === "string" ? r.data.email : "";
    return this.keep({ accessToken: f.accessToken, refreshToken: f.refreshToken, expiresAt: this.now() + f.expiresIn * 1e3, email });
  }
  /** Siempre «si existe, te mandamos un correo». */
  async recover(email, redirectTo) {
    const r = await call(this.fetchFn, `/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, { method: "POST", body: { email } });
    if (r.status === 429) throw new AuthError("rate_limited");
    if (r.status >= 500) throw new AuthError("server");
  }
  async updatePassword(password) {
    const s = await this.fresh();
    const r = await call(this.fetchFn, "/auth/v1/user", { method: "PUT", token: s.accessToken, body: { password } });
    if (r.status !== 200) throw new AuthError(problemOf(r.status, r.data));
  }
  async signOut() {
    const s = this.session;
    this.keep(null);
    if (s) await call(this.fetchFn, "/auth/v1/logout?scope=local", { method: "POST", token: s.accessToken }).catch(() => void 0);
  }
  /** Sesión vigente (la renueva si vence en menos de un minuto). */
  async fresh() {
    const s = this.session;
    if (!s) throw new AuthError("expired");
    return s.expiresAt - this.now() > 6e4 ? s : this.refresh(s.refreshToken);
  }
  /** Funciones del servidor para «Mi cuenta». Devuelve el código de error del servidor (p. ej. trial_used) o el dato. */
  async rpc(name, args = {}) {
    const s = await this.fresh();
    const r = await call(this.fetchFn, `/rest/v1/rpc/${name}`, { method: "POST", token: s.accessToken, body: args });
    if (r.status === 200) return { ok: true, data: r.data };
    if (r.status === 401) {
      this.keep(null);
      throw new AuthError("expired");
    }
    const msg = String(r.data?.message ?? "");
    const known = ["trial_used", "email_not_confirmed", "release_limit", "not_found"].find((k) => msg === k);
    return { ok: false, reason: known ?? "server" };
  }
}
function safeSession() {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}
export {
  Auth,
  AuthError,
  parseAuthFragment,
  problemOf
};
