import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { actualizarPatrocinador, crearPatrocinador, obtenerPatrocinador } from "../services/patrocinadores";
import { leerTorneos } from "../services/torneos";

const vacio = { nombre: "", aporte: "", torneo: "" };

// Convierte el JSON de la API a los valores de texto que usan los inputs
const haciaForm = (x) => ({ nombre: x.nombre ?? "", aporte: x.aporte ?? "", torneo: x.torneo?.id ? String(x.torneo.id) : "" });

export default function AdminPatrocinadorForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);
  const opciones = useCarga(() => Promise.all([leerTorneos()]));
  const actual = useCarga(() => editando ? obtenerPatrocinador(id) : Promise.resolve(null), [id]);

  useEffect(() => { if (actual.data) setForm(haciaForm(actual.data)); }, [actual.data]);

  const errorCarga = actual.error || opciones.error;
  if (errorCarga) return <Estado error={errorCarga} />;
  if (actual.cargando || opciones.cargando) return <Estado />;
  const [torneosLista] = opciones.data;

  const cambiar = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const clase = (campo, base = "form-control") => `${base} ${campos[campo] ? "is-invalid" : ""}`;

  const guardar = async (event) => {
    event.preventDefault();
    setGuardando(true);
    setError("");
    setCampos({});
    const datos = { nombre: form.nombre, aporte: form.aporte === "" ? null : Number(form.aporte), torneo: form.torneo ? { id: Number(form.torneo) } : null };
    try {
      if (editando) await actualizarPatrocinador(id, datos);
      else await crearPatrocinador(datos);
      navigate("/admin/patrocinadores");
    } catch (err) {
      const campos = err.campos || {};
      setError(Object.keys(campos).length ? "Revisa los campos marcados." : err.message);
      setCampos(campos);
      setGuardando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 860 }}>
    <Link className="small text-decoration-none" to="/admin/patrocinadores">← Patrocinadores</Link>
    <h1 className="mb-4">{editando ? "Editar patrocinador" : "Nuevo patrocinador"}</h1>
    <form className="arena-card p-4" onSubmit={guardar} noValidate>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="nombre">Nombre</label><input className={clase("nombre")} id="nombre" name="nombre" type="text" value={form.nombre} onChange={cambiar} />{campos.nombre && <div className="invalid-feedback">{campos.nombre}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="aporte">Aporte (CLP)</label><input className={clase("aporte")} id="aporte" name="aporte" type="number" min="0" value={form.aporte} onChange={cambiar} />{campos.aporte && <div className="invalid-feedback">{campos.aporte}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="torneo">Torneo</label><select className={clase("torneo", "form-select")} id="torneo" name="torneo" value={form.torneo} onChange={cambiar}><option value="">Selecciona una opción</option>{torneosLista.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>{campos.torneo && <div className="invalid-feedback">{campos.torneo}</div>}</div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4"><Link className="btn btn-outline-light" to="/admin/patrocinadores">Cancelar</Link><button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
    </form>
  </section>;
}
