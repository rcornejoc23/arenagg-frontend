import { del, get, post, put } from "./api.js";

export const leerTorneos = () => get("/api/torneos");
export const obtenerTorneo = (id) => get(`/api/torneos/${id}`);
export const crearTorneo = (datos) => post("/api/torneos", datos);
export const actualizarTorneo = (id, datos) => put(`/api/torneos/${id}`, datos);
export const eliminarTorneo = (id) => del(`/api/torneos/${id}`);
