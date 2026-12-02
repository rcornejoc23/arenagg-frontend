import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { actualizarPartida, crearPartida, obtenerPartida } from "../services/partidas";
import { leerTorneos } from "../services/torneos";
import { leerEquipos } from "../services/equipos";

const vacio = { torneo: "", equipoA: "", equipoB: "", ronda: "", fecha: "", puntajeA: "", puntajeB: "" };

// Convierte el JSON de la API a los valores de texto que usan los inputs
const haciaForm = (x) => ({ torneo: x.torneo?.id ? String(x.torneo.id) : "", equipoA: x.equipoA?.id ? String(x.equipoA.id) : "", equipoB: x.equipoB?.id ? String(x.equipoB.id) : "", ronda: x.ronda ?? "", fecha: x.fecha?.slice(0, 16) || "", puntajeA: x.puntajeA ?? "", puntajeB: x.puntajeB ?? "" });

export default function AdminPartidaForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);
  const opciones = useCarga(() => Promise.all([leerTorneos(), leerEquipos()]));
  const actual = useCarga(() => editando ? obtenerPartida(id) : Promise.resolve(null), [id]);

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
    const datos = { torneo: form.torneo ? { id: Number(form.torneo) } : null, equipoA: form.equipoA ? { id: Number(form.equipoA) } : null, equipoB: form.equipoB ? { id: Number(form.equipoB) } : null, ronda: form.ronda, fecha: form.fecha, puntajeA: form.puntajeA === "" ? null : Number(form.puntajeA), puntajeB: form.puntajeB === "" ? null : Number(form.puntajeB) };
    try {
      if (editando) await actualizarPartida(id, datos);
      else await crearPartida(datos);
      navigate("/admin/partidas");
    } catch (err) {
      const campos = err.campos || {};
      setError(Object.keys(campos).length ? "Revisa los campos marcados." : err.message);
      setCampos(campos);
      setGuardando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 860 }}>
    <Link className="small text-decoration-none" to="/admin/partidas">← Partidas</Link>
    <h1 className="mb-4">{editando ? "Editar partida" : "Nueva partida"}</h1>
    <form className="arena-card p-4" onSubmit={guardar} noValidate>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="torneo">Torneo</label><select className={clase("torneo", "form-select")} id="torneo" name="torneo" value={form.torneo} onChange={cambiar}><option value="">Selecciona una opción</option>{torneosLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.torneo && <div className="invalid-feedback">{campos.torneo}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="equipoA">Equipo A</label><select className={clase("equipoA", "form-select")} id="equipoA" name="equipoA" value={form.equipoA} onChange={cambiar}><option value="">Selecciona una opción</option>{equiposLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.equipoA && <div className="invalid-feedback">{campos.equipoA}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="equipoB">Equipo B</label><select className={clase("equipoB", "form-select")} id="equipoB" name="equipoB" value={form.equipoB} onChange={cambiar}><option value="">Selecciona una opción</option>{equiposLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.equipoB && <div className="invalid-feedback">{campos.equipoB}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="ronda">Ronda</label><input className={clase("ronda")} id="ronda" name="ronda" type="text" value={form.ronda} onChange={cambiar} />{campos.ronda && <div className="invalid-feedback">{campos.ronda}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="fecha">Fecha y hora</label><input className={clase("fecha")} id="fecha" name="fecha" type="datetime-local" value={form.fecha} onChange={cambiar} />{campos.fecha && <div className="invalid-feedback">{campos.fecha}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="puntajeA">Puntaje A <span className="text-secondary small">(opcional)</span></label><input className={clase("puntajeA")} id="puntajeA" name="puntajeA" type="number" min="0" value={form.puntajeA} onChange={cambiar} />{campos.puntajeA && <div className="invalid-feedback">{campos.puntajeA}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="puntajeB">Puntaje B <span className="text-secondary small">(opcional)</span></label><input className={clase("puntajeB")} id="puntajeB" name="puntajeB" type="number" min="0" value={form.puntajeB} onChange={cambiar} />{campos.puntajeB && <div className="invalid-feedback">{campos.puntajeB}</div>}</div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4"><Link className="btn btn-outline-light" to="/admin/partidas">Cancelar</Link><button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
    </form>
  </section>;
}
