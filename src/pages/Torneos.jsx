import { useState } from "react";
import Estado from "../components/Estado";
import TorneoCard from "../components/TorneoCard";
import { useCarga } from "../services/useCarga";
import { leerTorneos } from "../services/torneos";
import { estadosTorneo } from "../services/formato";

export default function Torneos() {
  const { data, error } = useCarga(leerTorneos);
  const [juego, setJuego] = useState("");
  const [estado, setEstado] = useState("");
  if (!data) return <Estado error={error} />;
  const juegos = [...new Set(data.map((t) => t.juego.nombre))];
  const visibles = data.filter((t) => (!juego || t.juego.nombre === juego) && (!estado || t.estado === estado));

  return <section className="container py-5">
    <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      <h1 className="mb-0">Torneos</h1>
      <div className="d-flex gap-2">
        <select className="form-select" aria-label="Filtrar por juego" value={juego} onChange={(e) => setJuego(e.target.value)}><option value="">Todos los juegos</option>{juegos.map((j) => <option key={j}>{j}</option>)}</select>
        <select className="form-select" aria-label="Filtrar por estado" value={estado} onChange={(e) => setEstado(e.target.value)}><option value="">Todos los estados</option>{estadosTorneo.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
      </div>
    </div>
    {visibles.length === 0 ? <p className="alert alert-secondary">No hay torneos con esos filtros.</p> :
      <div className="row g-3">{visibles.map((t) => <div className="col-md-6 col-lg-4" key={t.id}><TorneoCard torneo={t} /></div>)}</div>}
  </section>;
}
