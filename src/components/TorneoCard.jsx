import { Link } from "react-router-dom";
import { estadosTorneo, etiqueta, fecha, pesos } from "../services/formato";

export default function TorneoCard({ torneo }) {
  return <Link className="arena-card torneo-card h-100" to={`/torneos/${torneo.id}`}>
    <div className="d-flex justify-content-between gap-2"><span className="arena-eyebrow">{torneo.juego.nombre}</span><span className={`estado estado-${torneo.estado}`}>{etiqueta(estadosTorneo, torneo.estado)}</span></div>
    <h3 className="h5 my-2">{torneo.nombre}</h3>
    <p className="text-secondary small mb-3">{fecha(torneo.fechaInicio)} al {fecha(torneo.fechaFin)} · {torneo.sede.nombre}, {torneo.sede.ciudad}</p>
    <div className="d-flex justify-content-between small"><span>{torneo.cupos} cupos</span><strong className="premio">{pesos(torneo.premio)}</strong></div>
  </Link>;
}
