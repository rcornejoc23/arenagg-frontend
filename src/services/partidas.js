import { del, get, post, put } from "./api.js";

export const leerPartidas = () => get("/api/partidas");
export const obtenerPartida = (id) => get(`/api/partidas/${id}`);
export const crearPartida = (datos) => post("/api/partidas", datos);
export const actualizarPartida = (id, datos) => put(`/api/partidas/${id}`, datos);
export const eliminarPartida = (id) => del(`/api/partidas/${id}`);
