import { $, auth, backoff, busy, go, show, textOf, toggler } from "./comun.js";
import { AUTH_TEXT } from "./messages.js";
import { EMAIL_RE, cleanEmail } from "./password.js";

toggler("s-show", "s-pw");
let fails = 0;
let until = 0;
// Ya hay sesión en esta pestaña: directo a la cuenta.
auth.resume().then((s) => { if (s) go("cuenta.html") });
$("s-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = $("s-msg");
  if (Date.now() < until) return show(msg, `Esperá ${Math.ceil((until - Date.now()) / 1000)} s y probá de nuevo.`);
  const mail = cleanEmail($("s-email").value);
  const pw = $("s-pw").value;
  if (!EMAIL_RE.test(mail) || !pw) return show(msg, AUTH_TEXT.invalid_credentials);
  void busy($("s-btn"), "Entrando…", async () => {
    try {
      await auth.signIn(mail, pw);
      $("s-pw").value = "";
      go("cuenta.html");
    } catch (err) {
      fails += 1;
      until = Date.now() + backoff(fails);
      show(msg, textOf(err));
    }
  });
});
