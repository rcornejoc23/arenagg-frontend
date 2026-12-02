import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { actualizarJugador, crearJugador, obtenerJugador } from "../services/jugadores";
import { leerEquipos } from "../services/equipos";

const vacio = { nickname: "", nombre: "", rol: "", edad: "", equipo: "" };

// Convierte el JSON de la API a los valores de texto que usan los inputs
const haciaForm = (x) => ({ nickname: x.nickname ?? "", nombre: x.nombre ?? "", rol: x.rol ?? "", edad: x.edad ?? "", equipo: x.equipo?.id ? String(x.equipo.id) : "" });

export default function AdminJugadorForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);
  const opciones = useCarga(() => Promise.all([leerEquipos()]));
  const actual = useCarga(() => editando ? obtenerJugador(id) : Promise.resolve(null), [id]);

  useEffect(() => { if (actual.data) setForm(haciaForm(actual.data)); }, [actual.data]);

  const errorCarga = actual.error || opciones.error;
  if (errorCarga) return <Estado error={errorCarga} />;
  if (actual.cargando || opciones.cargando) return <Estado />;
  const [equiposLista] = opciones.data;

  const cambiar = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const clase = (campo, base = "form-control") => `${base} ${campos[campo] ? "is-invalid" : ""}`;

  const guardar = async (event) => {
    event.preventDefault();
    setGuardando(true);
    setError("");
    setCampos({});
    const datos = { nickname: form.nickname, nombre: form.nombre, rol: form.rol, edad: form.edad === "" ? null : Number(form.edad), equipo: form.equipo ? { id: Number(form.equipo) } : null };
    try {
      if (editando) await actualizarJugador(id, datos);
      else await crearJugador(datos);
      navigate("/admin/jugadores");
    } catch (err) {
      const campos = err.campos || {};
      setError(Object.keys(campos).length ? "Revisa los campos marcados." : err.message);
      setCampos(campos);
      setGuardando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 860 }}>
    <Link className="small text-decoration-none" to="/admin/jugadores">← Jugadores</Link>
    <h1 className="mb-4">{editando ? "Editar jugador" : "Nuevo jugador"}</h1>
    <form className="arena-card p-4" onSubmit={guardar} noValidate>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="nickname">Nickname</label><input className={clase("nickname")} id="nickname" name="nickname" type="text" value={form.nickname} onChange={cambiar} />{campos.nickname && <div className="invalid-feedback">{campos.nickname}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="nombre">Nombre</label><input className={clase("nombre")} id="nombre" name="nombre" type="text" value={form.nombre} onChange={cambiar} />{campos.nombre && <div className="invalid-feedback">{campos.nombre}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="rol">Rol en el equipo</label><input className={clase("rol")} id="rol" name="rol" type="text" value={form.rol} onChange={cambiar} />{campos.rol && <div className="invalid-feedback">{campos.rol}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="edad">Edad</label><input className={clase("edad")} id="edad" name="edad" type="number" min="0" value={form.edad} onChange={cambiar} />{campos.edad && <div className="invalid-feedback">{campos.edad}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="equipo">Equipo <span className="text-secondary small">(opcional)</span></label><select className={clase("equipo", "form-select")} id="equipo" name="equipo" value={form.equipo} onChange={cambiar}><option value="">Agente libre</option>{equiposLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.equipo && <div className="invalid-feedback">{campos.equipo}</div>}</div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4"><Link className="btn btn-outline-light" to="/admin/jugadores">Cancelar</Link><button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
    </form>
  </section>;
}
