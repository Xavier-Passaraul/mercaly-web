import { parseAuthFragment } from "./auth.js";
import { $, auth, busy, show, textOf, toggler } from "./comun.js";
import { PASSWORD_TEXT, passwordProblem } from "./password.js";

toggler("n-show", "n-pw");
const f = parseAuthFragment(location.hash);
// El token se saca de la barra de direcciones enseguida (historial, capturas, extensiones).
history.replaceState(null, "", location.pathname);
let email = "";
const bad = () => { $("n-wait").hidden = true; $("n-bad").hidden = false };
if (!f || "error" in f || f.type !== "recovery") bad();
else
  auth.fromFragment(f).then((s) => {
    email = s.email;
    $("n-wait").hidden = true;
    $("n-form").hidden = false;
  }, bad);

$("n-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const pw = $("n-pw").value;
  const p = passwordProblem(pw, email);
  if (p) return show($("n-msg"), PASSWORD_TEXT[p]);
  if (pw !== $("n-pw2").value) return show($("n-msg"), "Las contraseñas no coinciden.");
  void busy($("n-btn"), "Guardando…", async () => {
    try {
      await auth.updatePassword(pw);
      $("n-pw").value = $("n-pw2").value = "";
      $("n-form").hidden = true;
      $("n-done").hidden = false;
    } catch (err) { show($("n-msg"), textOf(err)) }
  });
});
