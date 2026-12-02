import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { actualizarEquipo, crearEquipo, obtenerEquipo } from "../services/equipos";

const vacio = { nombre: "", tag: "", pais: "" };

// Convierte el JSON de la API a los valores de texto que usan los inputs
const haciaForm = (x) => ({ nombre: x.nombre ?? "", tag: x.tag ?? "", pais: x.pais ?? "" });

export default function AdminEquipoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);

  const actual = useCarga(() => editando ? obtenerEquipo(id) : Promise.resolve(null), [id]);

  useEffect(() => { if (actual.data) setForm(haciaForm(actual.data)); }, [actual.data]);

  const errorCarga = actual.error;
  if (errorCarga) return <Estado error={errorCarga} />;
  if (actual.cargando) return <Estado />;

  const cambiar = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const clase = (campo, base = "form-control") => `${base} ${campos[campo] ? "is-invalid" : ""}`;

  const guardar = async (event) => {
    event.preventDefault();
    setGuardando(true);
    setError("");
    setCampos({});
    const datos = { nombre: form.nombre, tag: form.tag, pais: form.pais };
    try {
      if (editando) await actualizarEquipo(id, datos);
      else await crearEquipo(datos);
      navigate("/admin/equipos");
    } catch (err) {
      const campos = err.campos || {};
      setError(Object.keys(campos).length ? "Revisa los campos marcados." : err.message);
      setCampos(campos);
      setGuardando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 860 }}>
    <Link className="small text-decoration-none" to="/admin/equipos">← Equipos</Link>
    <h1 className="mb-4">{editando ? "Editar equipo" : "Nuevo equipo"}</h1>
    <form className="arena-card p-4" onSubmit={guardar} noValidate>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="nombre">Nombre</label><input className={clase("nombre")} id="nombre" name="nombre" type="text" value={form.nombre} onChange={cambiar} />{campos.nombre && <div className="invalid-feedback">{campos.nombre}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="tag">Tag</label><input className={clase("tag")} id="tag" name="tag" type="text" value={form.tag} onChange={cambiar} />{campos.tag && <div className="invalid-feedback">{campos.tag}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="pais">País</label><input className={clase("pais")} id="pais" name="pais" type="text" value={form.pais} onChange={cambiar} />{campos.pais && <div className="invalid-feedback">{campos.pais}</div>}</div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4"><Link className="btn btn-outline-light" to="/admin/equipos">Cancelar</Link><button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
    </form>
  </section>;
}
