import { del, get, post, put } from "./api.js";

export const leerPatrocinadores = () => get("/api/patrocinadores");
export const obtenerPatrocinador = (id) => get(`/api/patrocinadores/${id}`);
export const crearPatrocinador = (datos) => post("/api/patrocinadores", datos);
export const actualizarPatrocinador = (id, datos) => put(`/api/patrocinadores/${id}`, datos);
export const eliminarPatrocinador = (id) => del(`/api/patrocinadores/${id}`);
