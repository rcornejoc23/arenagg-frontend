import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../App";
import Estado from "../components/Estado";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, cargandoSesion, signIn } = useAuth();
  const [form, setForm] = useState({ correo: "", password: "" });
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  if (cargandoSesion) return <Estado />;
  if (session) return <section className="container py-5"><div className="alert alert-info">Ya iniciaste sesión como {session.nombre}.</div></section>;

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (!form.correo.trim() || !form.password) return setError("Completa correo y contraseña.");
    setEnviando(true);
    try {
      await signIn(form.correo, form.password);
      navigate(location.state?.from || "/admin", { replace: true });
    } catch (err) {
      setError(err.status === 401 ? "Correo o contraseña incorrectos." : err.message);
      setEnviando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 460 }}>
    <div className="arena-card p-4">
      <span className="arena-eyebrow">Acceso al panel</span>
      <h1 className="h2 mb-3">Iniciar sesión</h1>
      {!error && location.state?.message && <div className="alert alert-info" role="alert">{location.state.message}</div>}
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <form onSubmit={submit} noValidate>
        <label className="form-label" htmlFor="loginEmail">Correo</label>
        <input className="form-control mb-3" id="loginEmail" type="email" autoComplete="username" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
        <label className="form-label" htmlFor="loginPassword">Contraseña</label>
        <input className="form-control mb-4" id="loginPassword" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="btn btn-primary w-100" type="submit" disabled={enviando}>Ingresar</button>
      </form>
      <hr />
      <p className="small text-secondary mb-1">Demo admin: admin@arena.cl / Admin123</p>
      <p className="small text-secondary mb-0">Demo organizador: organizador@arena.cl / Orga123</p>
    </div>
  </section>;
}
