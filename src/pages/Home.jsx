import { Link } from "react-router-dom";
import Estado from "../components/Estado";
import TorneoCard from "../components/TorneoCard";
import { useCarga } from "../services/useCarga";
import { leerTorneos } from "../services/torneos";
import { leerPartidas } from "../services/partidas";
import { fechaHora } from "../services/formato";

export default function Home() {
  const { data, error } = useCarga(() => Promise.all([leerTorneos(), leerPartidas()]));
  if (!data) return <Estado error={error} />;
  const [torneos, partidas] = data;
  const proximos = torneos.filter((t) => t.estado !== "FINALIZADO");
  const resultados = partidas.filter((p) => p.puntajeA != null).slice(-4).reverse();

  return <>
    <section className="arena-hero"><div className="container">
      <span className="arena-eyebrow">Torneos de eSports</span>
      <h1>Organiza, inscribe y sigue cada partida</h1>
      <p className="lead">Torneos, equipos y resultados en un solo lugar.</p>
      <div className="d-flex gap-2 flex-wrap"><Link className="btn btn-primary btn-lg" to="/torneos">Ver torneos</Link><Link className="btn btn-outline-light btn-lg" to="/equipos">Equipos</Link></div>
    </div></section>
    <section className="container py-5">
      <h2 className="mb-3">Próximos y en curso</h2>
      {proximos.length === 0 ? <p className="text-secondary">No hay torneos próximos.</p> :
        <div className="row g-3">{proximos.map((t) => <div className="col-md-6 col-lg-4" key={t.id}><TorneoCard torneo={t} /></div>)}</div>}
      <h2 className="mt-5 mb-3">Últimos resultados</h2>
      {resultados.length === 0 ? <p className="text-secondary">Todavía no hay resultados.</p> :
        <div className="row g-3">{resultados.map((p) => <div className="col-md-6" key={p.id}><div className="arena-card p-3 marcador">
          <span className="small text-secondary">{p.torneo.nombre} · {p.ronda} · {fechaHora(p.fecha)}</span>
          <div className="d-flex justify-content-between align-items-center mt-2"><strong>{p.equipoA.tag}</strong><span className="puntaje">{p.puntajeA} - {p.puntajeB}</span><strong>{p.equipoB.tag}</strong></div>
          {p.ganador && <span className="small premio">Ganó {p.ganador}</span>}
        </div></div>)}</div>}
    </section>
  </>;
}
