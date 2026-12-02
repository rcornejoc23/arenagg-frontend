import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Estado from "../components/Estado";
import { useCarga } from "../services/useCarga";
import { actualizarUsuario, crearUsuario, obtenerUsuario } from "../services/usuarios";
import { roles } from "../services/formato";

const vacio = { nombre: "", correo: "", password: "", rol: roles[0][0] };

// Convierte el JSON de la API a los valores de texto que usan los inputs
const haciaForm = (x) => ({ nombre: x.nombre ?? "", correo: x.correo ?? "", password: "", rol: x.rol ?? "" });

export default function AdminUsuarioForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);
  const [form, setForm] = useState(vacio);
  const [error, setError] = useState("");
  const [campos, setCampos] = useState({});
  const [guardando, setGuardando] = useState(false);

  const actual = useCarga(() => editando ? obtenerUsuario(id) : Promise.resolve(null), [id]);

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
    const datos = { nombre: form.nombre, correo: form.correo, password: form.password, rol: form.rol };
    try {
      if (editando) await actualizarUsuario(id, datos);
      else await crearUsuario(datos);
      navigate("/admin/usuarios");
    } catch (err) {
      const campos = err.campos || {};
      setError(Object.keys(campos).length ? "Revisa los campos marcados." : err.message);
      setCampos(campos);
      setGuardando(false);
    }
  };

  return <section className="container py-5" style={{ maxWidth: 860 }}>
    <Link className="small text-decoration-none" to="/admin/usuarios">← Usuarios</Link>
    <h1 className="mb-4">{editando ? "Editar usuario" : "Nuevo usuario"}</h1>
    <form className="arena-card p-4" onSubmit={guardar} noValidate>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <div className="row g-3">
        <div className="col-md-6"><label className="form-label" htmlFor="nombre">Nombre</label><input className={clase("nombre")} id="nombre" name="nombre" type="text" value={form.nombre} onChange={cambiar} />{campos.nombre && <div className="invalid-feedback">{campos.nombre}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="correo">Correo</label><input className={clase("correo")} id="correo" name="correo" type="email" value={form.correo} onChange={cambiar} />{campos.correo && <div className="invalid-feedback">{campos.correo}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="password">Contraseña <span className="text-secondary small">(opcional)</span></label><input className={clase("password")} id="password" name="password" type="password" placeholder={editando ? "Déjala vacía para no cambiarla" : ""} value={form.password} onChange={cambiar} />{campos.password && <div className="invalid-feedback">{campos.password}</div>}</div>
        <div className="col-md-6"><label className="form-label" htmlFor="rol">Rol</label><select className={clase("rol", "form-select")} id="rol" name="rol" value={form.rol} onChange={cambiar}>{roles.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}</select>{campos.rol && <div className="invalid-feedback">{campos.rol}</div>}</div>
      </div>
      <div className="d-flex justify-content-end gap-2 mt-4"><Link className="btn btn-outline-light" to="/admin/usuarios">Cancelar</Link><button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? "Guardando..." : "Guardar"}</button></div>
    </form>
  </section>;
}
