import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { actualizarInscripcion, crearInscripcion, obtenerInscripcion } from "../services/inscripciones";
import { leerTorneos } from "../services/torneos";
import { leerEquipos } from "../services/equipos";
import { estadosInscripcion } from "../services/formato";

const vacio = { torneo: "", equipo: "", estado: estadosInscripcion[0][0] };

// Convierte el JSON de la API a los valores de texto que usan los inputs
const haciaForm = (x) => ({ torneo: x.torneo?.id ? String(x.torneo.id) : "", equipo: x.equipo?.id ? String(x.equipo.id) : "", estado: x.estado ?? "" });

export default function AdminInscripcionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);
  const opciones = useCarga(() => Promise.all([leerTorneos(), leerEquipos()]));
  const actual = useCarga(() => editando ? obtenerInscripcion(id) : Promise.resolve(null), [id]);

  useEffect(() => { if (actual.data) setForm(haciaForm(actual.data)); }, [actual.data]);

  const errorCarga = actual.error || opciones.error;
  if (errorCarga) return <Estado error={errorCarga} />;
  if (actual.cargando || opciones.cargando) return <Estado />;
  const [torneosLista, equiposLista] = opciones.data;

  const cambiar = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const clase = (campo, base = "form-control") => `${base} ${campos[campo] ? "is-invalid" : ""}`;

  const guardar = async (event) => {
    event.preventDefault();
    setGuardando(true);
    setError("");
    setCampos({});
    const datos = { torneo: form.torneo ? { id: Number(form.torneo) } : null, equipo: form.equipo ? { id: Number(form.equipo) } : null, estado: form.estado };
    try {
      if (editando) await actualizarInscripcion(id, datos);
      else await crearInscripcion(datos);
      navigate("/admin/inscripciones");
    } catch (err) {
      const campos = err.campos || {};
      setError(Object.keys(campos).length ? "Revisa los campos marcados." : err.message);
      setCampos(campos);
      setGuardando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 860 }}>
    <Link className="small text-decoration-none" to="/admin/inscripciones">← Inscripciones</Link>
    <h1 className="mb-4">{editando ? "Editar inscripción" : "Nueva inscripción"}</h1>
    <form className="arena-card p-4" onSubmit={guardar} noValidate>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="torneo">Torneo</label><select className={clase("torneo", "form-select")} id="torneo" name="torneo" value={form.torneo} onChange={cambiar}><option value="">Selecciona una opción</option>{torneosLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.torneo && <div className="invalid-feedback">{campos.torneo}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="equipo">Equipo</label><select className={clase("equipo", "form-select")} id="equipo" name="equipo" value={form.equipo} onChange={cambiar}><option value="">Selecciona una opción</option>{equiposLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.equipo && <div className="invalid-feedback">{campos.equipo}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="estado">Estado</label><select className={clase("estado", "form-select")} id="estado" name="estado" value={form.estado} onChange={cambiar}>{estadosInscripcion.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}</select>{campos.estado && <div className="invalid-feedback">{campos.estado}</div>}</div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4"><Link className="btn btn-outline-light" to="/admin/inscripciones">Cancelar</Link><button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
    </form>
  </section>;
}
