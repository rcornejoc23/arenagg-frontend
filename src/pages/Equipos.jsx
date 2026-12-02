import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { leerEquipos } from "../services/equipos";
import { leerJugadores } from "../services/jugadores";

export default function Equipos() {
  const { data, error } = useCarga(() => Promise.all([leerEquipos(), leerJugadores()]));
  if (!data) return <Estado error={error} />;
  const [equipos, jugadores] = data;
  const libres = jugadores.filter((j) => !j.equipo);

  return <section className="container py-5">
    <h1 className="mb-4">Equipos</h1>
    <div className="row g-3">{equipos.map((e) => {
      const plantel = jugadores.filter((j) => j.equipo?.id === e.id);
      return <div className="col-md-6 col-lg-4" key={e.id}><div className="arena-card p-3 h-100">
        <div className="d-flex align-items-center gap-3 mb-2"><span className="tag">{e.tag}</span><div><h2 className="h5 mb-0">{e.nombre}</h2><span className="small text-secondary">{e.pais}</span></div></div>
        {plantel.length === 0 ? <p className="small text-secondary mb-0">Sin jugadores registrados.</p> :
          <ul className="list-unstyled small mb-0">{plantel.map((j) => <li key={j.id}><strong>{j.nickname}</strong> · {j.rol}</li>)}</ul>}
      </div></div>;
    })}</div>
    {libres.length > 0 && <><h2 className="h4 mt-5">Agentes libres</h2><p className="text-secondary">{libres.map((j) => j.nickname).join(", ")}</p></>}
  </section>;
}
