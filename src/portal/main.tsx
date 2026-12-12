import { useCallback, useState } from "react";
import { LogOut } from "lucide-react";
import { createRoot } from "react-dom/client";
import { ApiError, hasApi, request, type PrivateRequest } from "./api";
import { AuthForm } from "./AuthForm";
import { Workspace } from "./Workspace";
import "./portal.css";

if (["/portal.html", "/portal/"].includes(window.location.pathname)) {
  history.replaceState(null, "", "/portal" + location.search + location.hash);
}
const sessionKey = "usdc.portal.session";
const resetCode = new URLSearchParams(window.location.search).get("code");
// An invitation or password reset starts a new employee session.
if (resetCode) sessionStorage.removeItem(sessionKey);

function Portal() {
  const [token, setToken] = useState(() => sessionStorage.getItem(sessionKey));
  const [notice, setNotice] = useState("");

  const logout = useCallback((message = "") => {
    sessionStorage.removeItem(sessionKey);
    setToken(null);
    setNotice(message);
  }, []);

  const privateRequest: PrivateRequest = useCallback(async (path, init) => {
    if (!token) throw new Error("Inicia sesión para continuar.");
    try {
      return await request(path, init, token);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401 && sessionStorage.getItem(sessionKey) === token) {
        logout(error.message);
      }
      throw error;
    }
  }, [logout, token]);

  function login(jwt: string) {
    sessionStorage.setItem(sessionKey, jwt);
    setToken(jwt);
    setNotice("");
  }

  if (!token || !hasApi) {
    return (
      <AuthForm
        code={new URLSearchParams(window.location.search).get("code")}
        initialMessage={notice}
        onLogin={login}
      />
    );
  }

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a href="/" className="brand" aria-label="USDC Consulting, volver al sitio público"><img src="/logo.png" alt="" /><span><strong>USDC</strong><small>Consulting</small></span></a>
          <span className="desk-title">Portal de inspecciones</span>
          <button type="button" className="desk-logout" onClick={() => logout()}><LogOut size={16} aria-hidden="true" /> Cerrar sesión</button>
        </div>
      </header>
      <main className="workspace">
        <Workspace api={privateRequest} />
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Portal />);
