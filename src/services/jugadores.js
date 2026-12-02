import { del, get, post, put } from "./api.js";

export const leerJugadores = () => get("/api/jugadores");
export const obtenerJugador = (id) => get(`/api/jugadores/${id}`);
export const crearJugador = (datos) => post("/api/jugadores", datos);
export const actualizarJugador = (id, datos) => put(`/api/jugadores/${id}`, datos);
export const eliminarJugador = (id) => del(`/api/jugadores/${id}`);
