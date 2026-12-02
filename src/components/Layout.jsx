import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../App";

export default function Layout({ children }) {
  const { session, cargandoSesion, signOut } = useAuth();
  const navClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;

  return <>
    <nav className="navbar navbar-expand-md arena-nav sticky-top"><div className="container">
      <Link className="navbar-brand arena-brand" to="/">Arena<span>GG</span></Link>
      <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-label="Abrir menú"><span className="navbar-toggler-icon" /></button>
      <div className="collapse navbar-collapse" id="menu">
        <div className="navbar-nav me-auto">
          <NavLink className={navClass} to="/torneos">Torneos</NavLink>
          <NavLink className={navClass} to="/equipos">Equipos</NavLink>
          {session && <NavLink className={navClass} to="/admin">Panel</NavLink>}
        </div>
        {!cargandoSesion && (session
          ? <div className="d-flex align-items-center gap-2"><span className="small text-secondary">{session.nombre} · {session.rol}</span><button className="btn btn-sm btn-outline-light" type="button" onClick={signOut}>Salir</button></div>
          : <Link className="btn btn-sm btn-primary" to="/login">Ingresar</Link>)}
      </div>
    </div></nav>
    <main>{children}</main>
    <footer className="arena-footer"><div className="container">ArenaGG · Examen Desarrollo Fullstack II</div></footer>
  </>;
}
