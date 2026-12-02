import { del, get, post, put } from "./api.js";

export const leerUsuarios = () => get("/api/usuarios");
export const obtenerUsuario = (id) => get(`/api/usuarios/${id}`);
export const crearUsuario = (datos) => post("/api/usuarios", datos);
export const actualizarUsuario = (id, datos) => put(`/api/usuarios/${id}`, datos);
export const eliminarUsuario = (id) => del(`/api/usuarios/${id}`);
