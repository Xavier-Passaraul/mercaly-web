import { $, auth, busy, page, show, textOf } from "./comun.js";
import { EMAIL_RE, cleanEmail } from "./password.js";

$("c-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const mail = cleanEmail($("c-email").value);
  if (!EMAIL_RE.test(mail)) return show($("c-msg"), "Revisá el correo.");
  void busy($("c-btn"), "Enviando…", async () => {
    try {
      await auth.recover(mail, page("nueva-clave.html"));
      $("c-form").hidden = true;
      $("c-sent").hidden = false;
    } catch (err) { show($("c-msg"), textOf(err)) }
  });
});
