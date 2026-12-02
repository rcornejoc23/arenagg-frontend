import { del, get, post, put } from "./api.js";

export const leerSedes = () => get("/api/sedes");
export const obtenerSede = (id) => get(`/api/sedes/${id}`);
export const crearSede = (datos) => post("/api/sedes", datos);
export const actualizarSede = (id, datos) => put(`/api/sedes/${id}`, datos);
export const eliminarSede = (id) => del(`/api/sedes/${id}`);
