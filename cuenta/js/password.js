// Generado desde merkalygo-web/src/lib (TypeScript con pruebas). Editar allá y volver a generar.
const PASSWORD_MIN = 10;
const PASSWORD_MAX = 72;
const COMMON = ["contrase\xF1a", "password", "123456", "qwerty", "merkaly", "merkalygo", "almacen", "kiosco", "argentina"];
function passwordProblem(pw, email = "") {
  if (pw.length < PASSWORD_MIN) return "short";
  if (pw.length > PASSWORD_MAX) return "long";
  const low = pw.toLowerCase();
  const local = email.split("@")[0]?.toLowerCase() ?? "";
  if (local.length >= 4 && low.includes(local)) return "has_email";
  if (/^(.)\1+$/.test(pw) || /^\d+$/.test(pw) || COMMON.some((w) => low.includes(w)) || new Set(pw).size < 5) return "simple";
  return null;
}
const PASSWORD_TEXT = {
  short: `Us\xE1 al menos ${PASSWORD_MIN} caracteres.`,
  long: `Us\xE1 como m\xE1ximo ${PASSWORD_MAX} caracteres.`,
  simple: "Es muy f\xE1cil de adivinar. Prob\xE1 con una frase de varias palabras.",
  has_email: "No uses tu correo dentro de la contrase\xF1a."
};
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const cleanEmail = (e) => e.trim().toLowerCase();
export {
  EMAIL_RE,
  PASSWORD_MAX,
  PASSWORD_MIN,
  PASSWORD_TEXT,
  cleanEmail,
  passwordProblem
};
