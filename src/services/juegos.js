import { del, get, post, put } from "./api.js";

export const leerJuegos = () => get("/api/juegos");
export const obtenerJuego = (id) => get(`/api/juegos/${id}`);
export const crearJuego = (datos) => post("/api/juegos", datos);
export const actualizarJuego = (id, datos) => put(`/api/juegos/${id}`, datos);
export const eliminarJuego = (id) => del(`/api/juegos/${id}`);
