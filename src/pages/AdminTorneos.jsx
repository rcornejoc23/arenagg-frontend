import { useState } from "react";
import { Link } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { eliminarTorneo, leerTorneos } from "../services/torneos";
import { estadosTorneo, etiqueta, fecha, pesos } from "../services/formato";

export default function AdminTorneos() {
  const { data, error, recargar } = useCarga(leerTorneos);
  const [mensaje, setMensaje] = useState("");

  if (!data) return <Estado error={error} />;

  const eliminar = async (x) => {
    if (!window.confirm(`¿Eliminar ${x.nombre}?`)) return;
    try {
      await eliminarTorneo(x.id);
      setMensaje("");
      recargar();
    } catch (err) {
      setMensaje(err.message);
    }
  };

  return <section className="container py-5">
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div><Link className="small text-decoration-none" to="/admin">← Panel</Link><h1 className="mb-0">Torneos</h1><p className="text-secondary mb-0">{data.length} registro(s)</p></div>
      <Link className="btn btn-primary" to="/admin/torneos/nuevo">Nuevo torneo</Link>
    </div>
    {mensaje && <div className="alert alert-warning" role="alert">{mensaje}</div>}
    {data.length === 0 ? <div className="alert alert-secondary">Todavía no hay registros. Crea un torneo con el botón de arriba.</div> :
      <div className="table-responsive arena-card"><table className="table table-hover align-middle mb-0">
        <thead><tr><th>Nombre</th><th>Juego</th><th>Sede</th><th>Fechas</th><th>Cupos</th><th>Premio</th><th>Estado</th><th className="text-end">Acciones</th></tr></thead>
        <tbody>{data.map((x) => <tr key={x.id}><td>{x.nombre}</td><td>{x.juego.nombre}</td><td>{x.sede.nombre}</td><td>{`${fecha(x.fechaInicio)} al ${fecha(x.fechaFin)}`}</td><td>{x.cupos}</td><td>{pesos(x.premio)}</td><td>{etiqueta(estadosTorneo, x.estado)}</td><td className="text-end text-nowrap"><Link className="btn btn-sm btn-outline-light me-2" to={`/admin/torneos/${x.id}/editar`}>Editar</Link><button className="btn btn-sm btn-outline-danger" type="button" onClick={() => eliminar(x)}>Eliminar</button></td></tr>)}</tbody>
      </table></div>}
  </section>;
}
