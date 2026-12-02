import { useState } from "react";
import { Link } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { eliminarPartida, leerPartidas } from "../services/partidas";
import { fechaHora } from "../services/formato";

export default function AdminPartidas() {
  const { data, error, recargar } = useCarga(leerPartidas);
  const [mensaje, setMensaje] = useState("");

  if (!data) return <Estado error={error} />;

  const eliminar = async (x) => {
    if (!window.confirm(`¿Eliminar ${`${x.equipoA.tag} vs ${x.equipoB.tag}`}?`)) return;
    try {
      await eliminarPartida(x.id);
      setMensaje("");
      recargar();
    } catch (err) {
      setMensaje(err.message);
    }
  };

  return <section className="container py-5">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div><Link className="small text-decoration-none" to="/admin">← Panel</Link><h1 className="mb-0">Partidas</h1><p className="text-secondary mb-0">{data.length} registro(s)</p></div>
      <Link className="btn btn-primary" to="/admin/partidas/nuevo">Nueva partida</Link>
    </div>
    {mensaje && <div className="alert alert-warning" role="alert">{mensaje}</div>}
    {data.length === 0 ? <div className="alert alert-secondary">Todavía no hay registros. Crea una partida con el botón de arriba.</div> :
      <div className="table-responsive arena-card"><table className="table table-hover align-middle mb-0">
        <thead><tr><th>Torneo</th><th>Ronda</th><th>Partida</th><th>Resultado</th><th>Fecha</th><th className="text-end">Acciones</th></tr></thead>
        <tbody>{data.map((x) => <tr key={x.id}><td>{x.torneo.nombre}</td><td>{x.ronda}</td><td>{`${x.equipoA.tag} vs ${x.equipoB.tag}`}</td><td>{x.puntajeA == null ? "Por jugar" : `${x.puntajeA} - ${x.puntajeB}`}</td><td>{fechaHora(x.fecha)}</td><td className="text-end text-nowrap"><Link className="btn btn-sm btn-outline-light me-2" to={`/admin/partidas/${x.id}/editar`}>Editar</Link><button className="btn btn-sm btn-outline-danger" type="button" onClick={() => eliminar(x)}>Eliminar</button></td></tr>)}</tbody>
      </table></div>}
  </section>;
}
