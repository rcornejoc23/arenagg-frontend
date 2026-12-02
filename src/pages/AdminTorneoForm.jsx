import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { actualizarTorneo, crearTorneo, obtenerTorneo } from "../services/torneos";
import { leerJuegos } from "../services/juegos";
import { leerSedes } from "../services/sedes";
import { estadosTorneo } from "../services/formato";

const vacio = { nombre: "", juego: "", sede: "", fechaInicio: "", fechaFin: "", cupos: "", premio: "", estado: estadosTorneo[0][0] };

// Convierte el JSON de la API a los valores de texto que usan los inputs
const haciaForm = (x) => ({ nombre: x.nombre ?? "", juego: x.juego?.id ? String(x.juego.id) : "", sede: x.sede?.id ? String(x.sede.id) : "", fechaInicio: x.fechaInicio ?? "", fechaFin: x.fechaFin ?? "", cupos: x.cupos ?? "", premio: x.premio ?? "", estado: x.estado ?? "" });

export default function AdminTorneoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);
  const opciones = useCarga(() => Promise.all([leerJuegos(), leerSedes()]));
  const actual = useCarga(() => editando ? obtenerTorneo(id) : Promise.resolve(null), [id]);

  useEffect(() => { if (actual.data) setForm(haciaForm(actual.data)); }, [actual.data]);

  const errorCarga = actual.error || opciones.error;
  if (errorCarga) return <Estado error={errorCarga} />;
  if (actual.cargando || opciones.cargando) return <Estado />;
  const [juegosLista, sedesLista] = opciones.data;

  const cambiar = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const clase = (campo, base = "form-control") => `${base} ${campos[campo] ? "is-invalid" : ""}`;

  const guardar = async (event) => {
    event.preventDefault();
    setGuardando(true);
    setError("");
    setCampos({});
    const datos = { nombre: form.nombre, juego: form.juego ? { id: Number(form.juego) } : null, sede: form.sede ? { id: Number(form.sede) } : null, fechaInicio: form.fechaInicio, fechaFin: form.fechaFin, cupos: form.cupos === "" ? null : Number(form.cupos), premio: form.premio === "" ? null : Number(form.premio), estado: form.estado };
    try {
      if (editando) await actualizarTorneo(id, datos);
      else await crearTorneo(datos);
      navigate("/admin/torneos");
    } catch (err) {
      const campos = err.campos || {};
      setError(Object.keys(campos).length ? "Revisa los campos marcados." : err.message);
      setCampos(campos);
      setGuardando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 860 }}>
    <Link className="small text-decoration-none" to="/admin/torneos">← Torneos</Link>
    <h1 className="mb-4">{editando ? "Editar torneo" : "Nuevo torneo"}</h1>
    <form className="arena-card p-4" onSubmit={guardar} noValidate>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="nombre">Nombre</label><input className={clase("nombre")} id="nombre" name="nombre" type="text" value={form.nombre} onChange={cambiar} />{campos.nombre && <div className="invalid-feedback">{campos.nombre}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="juego">Juego</label><select className={clase("juego", "form-select")} id="juego" name="juego" value={form.juego} onChange={cambiar}><option value="">Selecciona una opción</option>{juegosLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.juego && <div className="invalid-feedback">{campos.juego}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="sede">Sede</label><select className={clase("sede", "form-select")} id="sede" name="sede" value={form.sede} onChange={cambiar}><option value="">Selecciona una opción</option>{sedesLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.sede && <div className="invalid-feedback">{campos.sede}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="fechaInicio">Fecha de inicio</label><input className={clase("fechaInicio")} id="fechaInicio" name="fechaInicio" type="date" value={form.fechaInicio} onChange={cambiar} />{campos.fechaInicio && <div className="invalid-feedback">{campos.fechaInicio}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="fechaFin">Fecha de término</label><input className={clase("fechaFin")} id="fechaFin" name="fechaFin" type="date" value={form.fechaFin} onChange={cambiar} />{campos.fechaFin && <div className="invalid-feedback">{campos.fechaFin}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="cupos">Cupos</label><input className={clase("cupos")} id="cupos" name="cupos" type="number" min="0" value={form.cupos} onChange={cambiar} />{campos.cupos && <div className="invalid-feedback">{campos.cupos}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="premio">Premio (CLP)</label><input className={clase("premio")} id="premio" name="premio" type="number" min="0" value={form.premio} onChange={cambiar} />{campos.premio && <div className="invalid-feedback">{campos.premio}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="estado">Estado</label><select className={clase("estado", "form-select")} id="estado" name="estado" value={form.estado} onChange={cambiar}>{estadosTorneo.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}</select>{campos.estado && <div className="invalid-feedback">{campos.estado}</div>}</div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4"><Link className="btn btn-outline-light" to="/admin/torneos">Cancelar</Link><button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
    </form>
  </section>;
}
