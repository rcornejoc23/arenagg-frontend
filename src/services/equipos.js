import { del, get, post, put } from "./api.js";

export const leerEquipos = () => get("/api/equipos");
export const obtenerEquipo = (id) => get(`/api/equipos/${id}`);
export const crearEquipo = (datos) => post("/api/equipos", datos);
export const actualizarEquipo = (id, datos) => put(`/api/equipos/${id}`, datos);
export const eliminarEquipo = (id) => del(`/api/equipos/${id}`);
