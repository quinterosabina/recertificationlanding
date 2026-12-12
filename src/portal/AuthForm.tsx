import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import buildingPhoto from "../assets/building.jpg";
import { ApiError, errorMessage, hasApi, request } from "./api";
import "./access.css";

function PasswordInput({ name, label, isNew = false }: { name: string; label: string; isNew?: boolean }) {
  const [visible, setVisible] = useState(false);
  const inputId = `access-${name}`;
  return (
    <span className="access-input">
      <LockKeyhole aria-hidden="true" />
      <input id={inputId} name={name} type={visible ? "text" : "password"}
        autoComplete={isNew ? "new-password" : "current-password"} placeholder="••••••••" required />
      <button className="access-reveal" type="button" aria-label={`Mostrar ${label.toLowerCase()}`}
        aria-pressed={visible} aria-controls={inputId} onClick={() => setVisible(!visible)}>
        {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
      </button>
    </span>
  );
}

const copy = {
  login: { title: "Acceso del equipo", description: "Ingresa con tu cuenta de USDC para consultar tus expedientes de inspección.", action: "Entrar" },
  forgot: { title: "Recuperar contraseña", description: "Escribe el correo de tu cuenta para recibir un enlace de recuperación.", action: "Enviar enlace" },
  reset: { title: "Establecer contraseña", description: "Elige una contraseña nueva y confírmala para volver a tus expedientes.", action: "Guardar contraseña" },
};

export function AuthForm({ code, initialMessage, onLogin }: {
  code: string | null;
  initialMessage: string;
  onLogin: (token: string) => void;
}) {
  const [mode, setMode] = useState<"login" | "forgot" | "reset">(code ? "reset" : "login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(initialMessage);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousMode = useRef(mode);
  useEffect(() => {
    if (mode !== previousMode.current) heading.current?.focus();
    previousMode.current = mode;
  }, [mode]);
  const passwordLabel = mode === "reset" ? "Nueva contraseña" : "Contraseña";

  function goTo(next: "login" | "forgot", message = "") {
    if (mode === "reset") {
      const url = new URL(window.location.href);
      url.searchParams.delete("code");
      window.history.replaceState(null, "", url.pathname + url.search);
    }
    setMode(next);
    setError("");
    setNotice(message);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !hasApi) return;
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "").trim();
    const password = String(values.get("password") ?? "");
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (mode === "login") {
        const response = await request("/auth/local", { method: "POST", body: JSON.stringify({ identifier: email, password }) });
        const { jwt } = await response.json();
        if (typeof jwt !== "string" || !jwt) throw new Error("El servidor no devolvió una sesión válida.");
        onLogin(jwt);
      } else if (mode === "forgot") {
        await request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
        goTo("login", "Si el correo pertenece a una cuenta del equipo, recibirás un enlace de recuperación.");
      } else {
        const passwordConfirmation = String(values.get("confirmation") ?? "");
        if (password !== passwordConfirmation) throw new Error("Las contraseñas deben coincidir.");
        await request("/auth/reset-password", { method: "POST", body: JSON.stringify({ code, password, passwordConfirmation }) });
        goTo("login", "Contraseña guardada. Ya puedes iniciar sesión.");
      }
    } catch (cause) {
      const invalid = cause instanceof ApiError && (cause.status === 400 || cause.status === 401);
      if (invalid && mode === "login") setError("Comprueba tu correo y contraseña o solicita acceso al administrador.");
      else if (invalid && mode === "reset") setError("Comprueba la contraseña. Si el enlace caducó, solicita otro desde «Recuperar contraseña».");
      else setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="access-layout">
      <a className="access-brand" href="/" aria-label="USDC Consulting, volver al sitio público">
        <img src="/logo.png" alt="" width="47" height="39" />
        <span><strong>USDC</strong><span>Consulting</span></span>
      </a>
      <section className="access-form" aria-labelledby="auth-title">
        <h1 id="auth-title" tabIndex={-1} ref={heading}>{copy[mode].title}</h1>
        <p className="access-description">{hasApi ? copy[mode].description : "El acceso del equipo está pendiente de activación. Podrás iniciar sesión aquí cuando esté disponible."}</p>
        {error && <p role="alert" className="access-feedback is-error">
          <CircleAlert aria-hidden="true" />{error}
        </p>}
        {notice && <p role="status" className="access-feedback"><CheckCircle2 aria-hidden="true" />{notice}</p>}
        <form key={mode} onSubmit={submit}>
          <fieldset disabled={busy || !hasApi}>
            {mode !== "reset" && <div className="access-field">
              <label htmlFor="access-email">Correo del equipo</label>
              <span className="access-input">
                <Mail aria-hidden="true" />
                <input id="access-email" type="email" name="email" autoComplete="username"
                  autoCapitalize="none" spellCheck={false} placeholder="nombre@empresa.com" required />
              </span>
            </div>}
            {mode !== "forgot" && <div className="access-field">
              <div className="access-label-row">
                <label htmlFor="access-password">{passwordLabel}</label>
                {mode === "login" && <button className="access-inline-link" type="button" onClick={() => goTo("forgot")}>Recuperar contraseña</button>}
              </div>
              <PasswordInput name="password" label={passwordLabel} isNew={mode === "reset"} />
            </div>}
            {mode === "reset" && <div className="access-field">
              <label htmlFor="access-confirmation">Confirmar nueva contraseña</label>
              <PasswordInput name="confirmation" label="confirmación de contraseña" isNew />
            </div>}
            <button className="access-submit" type="submit">
              <span>{busy ? "Procesando…" : copy[mode].action}</span>
              {busy ? <LoaderCircle className="access-spinner" aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
            </button>
          </fieldset>
        </form>
        {mode !== "login" && <button type="button" className="access-back" disabled={busy} onClick={() => goTo("login")}>
          <ArrowLeft aria-hidden="true" /> Volver al acceso
        </button>}
      </section>
      <a className="access-exit" href="/"><ArrowLeft aria-hidden="true" /> Volver al sitio de USDC</a>
      <aside className="access-visual" aria-label="Recertificación estructural">
        <img className="access-photo" src={buildingPhoto} alt="" fetchPriority="high" />
        <div className="access-drawing" aria-hidden="true" />
        <div className="access-caption">
          <span className="access-rule" aria-hidden="true" />
          <p>Recertificación<br />estructural</p>
        </div>
      </aside>
    </main>
  );
}
