import { Link } from "react-router-dom";
import { useAuth } from "../App";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { leerJuegos } from "../services/juegos";
import { leerSedes } from "../services/sedes";
import { leerTorneos } from "../services/torneos";
import { leerEquipos } from "../services/equipos";
import { leerJugadores } from "../services/jugadores";
import { leerInscripciones } from "../services/inscripciones";
import { leerPartidas } from "../services/partidas";
import { leerPatrocinadores } from "../services/patrocinadores";
import { leerUsuarios } from "../services/usuarios";

// Ruta, nombre y consulta de cada entidad del panel
const ENTIDADES = [
  ["juegos", "Juegos", leerJuegos],
  ["sedes", "Sedes", leerSedes],
  ["torneos", "Torneos", leerTorneos],
  ["equipos", "Equipos", leerEquipos],
  ["jugadores", "Jugadores", leerJugadores],
  ["inscripciones", "Inscripciones", leerInscripciones],
  ["partidas", "Partidas", leerPartidas],
  ["patrocinadores", "Patrocinadores", leerPatrocinadores]
];

export default function AdminDashboard() {
  const { session } = useAuth();
  const esAdmin = session.rol === "ADMIN";
  const lista = esAdmin ? [...ENTIDADES, ["usuarios", "Usuarios", leerUsuarios]] : ENTIDADES;
  const { data, error } = useCarga(() => Promise.all(lista.map(([, , leer]) => leer())), [esAdmin]);
  if (!data) return <Estado error={error} />;

  return <section className="container py-5">
    <span className="arena-eyebrow">Panel de {esAdmin ? "administración" : "organización"}</span>
    <h1 className="mb-4">Hola, {session.nombre}</h1>
    <div className="row g-3">{lista.map(([ruta, nombre], i) => <div className="col-6 col-md-4 col-lg-3" key={ruta}>
      <Link className="arena-card panel-card" to={`/admin/${ruta}`}><span className="small text-secondary">{nombre}</span><strong>{data[i].length}</strong><span className="small">Administrar →</span></Link>
    </div>)}</div>
  </section>;
}
