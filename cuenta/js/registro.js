import { $, auth, busy, page, show, textOf, toggler } from "./comun.js";
import { EMAIL_RE, PASSWORD_TEXT, cleanEmail, passwordProblem } from "./password.js";

const started = Date.now();
toggler("r-show", "r-pw");
$("r-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = $("r-msg");
  const mail = cleanEmail($("r-email").value);
  const pw = $("r-pw").value;
  if (!EMAIL_RE.test(mail)) return show(msg, "Revisá el correo.");
  const p = passwordProblem(pw, mail);
  if (p) return show(msg, PASSWORD_TEXT[p]);
  if (pw !== $("r-pw2").value) return show(msg, "Las contraseñas no coinciden.");
  if (!$("r-terms").checked) return show(msg, "Tenés que aceptar los términos.");
  const done = () => { $("r-form").hidden = true; $("r-sent").hidden = false; };
  // Bots: campo oculto lleno o envío en menos de 2 s → se finge éxito sin llamar al servidor.
  if ($("r-web").value || Date.now() - started < 2000) return done();
  void busy($("r-btn"), "Creando…", async () => {
    try {
      await auth.signUp(mail, pw, page("cuenta.html"));
      $("r-pw").value = $("r-pw2").value = "";
      done();
    } catch (err) { show(msg, textOf(err)) }
  });
});
