import { del, get, post, put } from "./api.js";

export const leerInscripciones = () => get("/api/inscripciones");
export const obtenerInscripcion = (id) => get(`/api/inscripciones/${id}`);
export const crearInscripcion = (datos) => post("/api/inscripciones", datos);
export const actualizarInscripcion = (id, datos) => put(`/api/inscripciones/${id}`, datos);
export const eliminarInscripcion = (id) => del(`/api/inscripciones/${id}`);
