import { Link, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { obtenerTorneo } from "../services/torneos";
import { leerInscripciones } from "../services/inscripciones";
import { leerPartidas } from "../services/partidas";
import { leerPatrocinadores } from "../services/patrocinadores";
import { estadosInscripcion, estadosTorneo, etiqueta, fecha, fechaHora, pesos } from "../services/formato";

export default function TorneoDetalle() {
  const { id } = useParams();
  const { data, error } = useCarga(() => Promise.all([obtenerTorneo(id), leerInscripciones(), leerPartidas(), leerPatrocinadores()]), [id]);
  if (!data) return <Estado error={error} />;
  const [torneo, inscripciones, partidas, patrocinadores] = data;
  // shortcut: filtra en el navegador; con muchos datos convendria un endpoint por torneo
  const delTorneo = (x) => x.torneo.id === torneo.id;
  const equipos = inscripciones.filter((i) => delTorneo(i) && i.estado !== "RECHAZADA");
  const suyas = partidas.filter(delTorneo);
  const marcas = patrocinadores.filter(delTorneo);

  return <section className="container py-5">
    <Link className="small text-decoration-none" to="/torneos">← Torneos</Link>
    <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 my-3">
      <div><span className="arena-eyebrow">{torneo.juego.nombre} · {torneo.juego.plataforma}</span><h1 className="mb-1">{torneo.nombre}</h1>
        <p className="text-secondary mb-0">{fecha(torneo.fechaInicio)} al {fecha(torneo.fechaFin)} · {torneo.sede.nombre}, {torneo.sede.ciudad}</p></div>
      <span className={`estado estado-${torneo.estado}`}>{etiqueta(estadosTorneo, torneo.estado)}</span>
    </div>
    <div className="row g-3 mb-4">
      <div className="col-6 col-md-3"><div className="arena-card p-3"><span className="small text-secondary">Premio</span><strong className="d-block fs-4 premio">{pesos(torneo.premio)}</strong></div></div>
      <div className="col-6 col-md-3"><div className="arena-card p-3"><span className="small text-secondary">Cupos usados</span><strong className="d-block fs-4">{equipos.length} / {torneo.cupos}</strong></div></div>
    </div>
    <div className="row g-4">
      <div className="col-lg-5"><h2 className="h4">Equipos inscritos</h2>
        {equipos.length === 0 ? <p className="text-secondary">Aún no hay equipos.</p> : <ul className="list-group">{equipos.map((i) => <li className="list-group-item d-flex justify-content-between" key={i.id}><span><strong>{i.equipo.tag}</strong> {i.equipo.nombre}</span><span className="small text-secondary">{etiqueta(estadosInscripcion, i.estado)}</span></li>)}</ul>}
        <h2 className="h4 mt-4">Patrocinadores</h2>
        {marcas.length === 0 ? <p className="text-secondary">Sin patrocinadores.</p> : <ul className="list-group">{marcas.map((m) => <li className="list-group-item d-flex justify-content-between" key={m.id}><span>{m.nombre}</span><span>{pesos(m.aporte)}</span></li>)}</ul>}
      </div>
      <div className="col-lg-7"><h2 className="h4">Partidas</h2>
        {suyas.length === 0 ? <p className="text-secondary">Sin partidas programadas.</p> : <div className="d-grid gap-2">{suyas.map((p) => <div className="arena-card p-3 marcador" key={p.id}>
          <span className="small text-secondary">{p.ronda} · {fechaHora(p.fecha)}</span>
          <div className="d-flex justify-content-between align-items-center mt-1"><span>{p.equipoA.nombre}</span><span className="puntaje">{p.puntajeA == null ? "vs" : `${p.puntajeA} - ${p.puntajeB}`}</span><span>{p.equipoB.nombre}</span></div>
        </div>)}</div>}
      </div>
    </div>
  </section>;
}
