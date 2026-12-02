import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../App";
import Estado from "./Estado";

// roles: lista de roles que pueden ver la pantalla, por ejemplo ["ADMIN", "ORGANIZADOR"]
export default function ProtectedRoute({ children, roles }) {
  const location = useLocation();
  const { session, cargandoSesion } = useAuth();

  // Tras recargar se espera la respuesta del servidor antes de decidir
  if (cargandoSesion) return <Estado />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname, message: "Inicia sesión para acceder al panel." }} />;
  if (roles && !roles.includes(session.rol)) return <section className="container py-5"><div className="alert alert-danger" role="alert"><h1 className="h4">Acceso denegado</h1><p>Tu rol no tiene permiso para ver esta sección.</p><Link className="btn btn-outline-light" to="/admin">Volver al panel</Link></div></section>;
  return children;
}
