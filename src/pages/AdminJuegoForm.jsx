import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { actualizarJuego, crearJuego, obtenerJuego } from "../services/juegos";

const vacio = { nombre: "", genero: "", plataforma: "" };

// Convierte el JSON de la API a los valores de texto que usan los inputs
const haciaForm = (x) => ({ nombre: x.nombre ?? "", genero: x.genero ?? "", plataforma: x.plataforma ?? "" });

export default function AdminJuegoForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);

  const actual = useCarga(() => editando ? obtenerJuego(id) : Promise.resolve(null), [id]);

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
    const datos = { nombre: form.nombre, genero: form.genero, plataforma: form.plataforma };
    try {
      if (editando) await actualizarJuego(id, datos);
      else await crearJuego(datos);
      navigate("/admin/juegos");
    } catch (err) {
      const campos = err.campos || {};
      setError(Object.keys(campos).length ? "Revisa los campos marcados." : err.message);
      setCampos(campos);
      setGuardando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 860 }}>
    <Link className="small text-decoration-none" to="/admin/juegos">← Juegos</Link>
    <h1 className="mb-4">{editando ? "Editar juego" : "Nuevo juego"}</h1>
    <form className="arena-card p-4" onSubmit={guardar} noValidate>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="nombre">Nombre</label><input className={clase("nombre")} id="nombre" name="nombre" type="text" value={form.nombre} onChange={cambiar} />{campos.nombre && <div className="invalid-feedback">{campos.nombre}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="genero">Género</label><input className={clase("genero")} id="genero" name="genero" type="text" value={form.genero} onChange={cambiar} />{campos.genero && <div className="invalid-feedback">{campos.genero}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="plataforma">Plataforma</label><input className={clase("plataforma")} id="plataforma" name="plataforma" type="text" value={form.plataforma} onChange={cambiar} />{campos.plataforma && <div className="invalid-feedback">{campos.plataforma}</div>}</div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4"><Link className="btn btn-outline-light" to="/admin/juegos">Cancelar</Link><button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
    </form>
  </section>;
}
