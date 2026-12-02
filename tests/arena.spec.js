import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { escucharSesion, get, guardarSesion } from "../src/services/api.js";
import { AuthProvider } from "../src/App.jsx";
import ProtectedRoute from "../src/components/ProtectedRoute.jsx";
import AdminJuegoForm from "../src/pages/AdminJuegoForm.jsx";
import AdminTorneos from "../src/pages/AdminTorneos.jsx";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const h = React.createElement;
const ADMIN = { id: 1, nombre: "Administrador", correo: "admin@arena.cl", rol: "ADMIN" };
const ORGA = { id: 2, nombre: "Organizador", correo: "organizador@arena.cl", rol: "ORGANIZADOR" };
const TORNEO = { id: 3, nombre: "Copa", fechaInicio: "2027-01-10", fechaFin: "2027-01-12", cupos: 8, premio: 1000, estado: "PROXIMO", juego: { id: 1, nombre: "Valorant" }, sede: { id: 1, nombre: "Duoc" } };
let llamadas;

function simularApi(rutas = {}) {
  llamadas = [];
  const todas = { "POST /api/auth/refresh": [401, {}], ...rutas };
  spyOn(window, "fetch").and.callFake(async (url, opciones = {}) => {
    const clave = `${opciones.method || "GET"} ${new URL(url).pathname}`;
    llamadas.push({ clave, ...opciones });
    const ruta = todas[clave];
    if (!ruta) throw new Error(`Ruta no simulada: ${clave}`);
    const [status, body] = typeof ruta === "function" ? ruta(opciones) : ruta;
    return new Response(status === 204 ? null : JSON.stringify(body), { status });
  });
}

const esperar = (accion) => act(async () => { accion(); await new Promise((listo) => setTimeout(listo, 20)); });
async function render(element) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(element));
  await esperar(() => {});
  return { container, cleanup: () => act(() => root.unmount()) };
}
const escribir = (input, valor) => esperar(() => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, valor);
  input.dispatchEvent(new Event("input", { bubbles: true }));
});

beforeEach(() => { escucharSesion(() => {}); guardarSesion(null); });
afterEach(() => { document.body.innerHTML = ""; });

describe("Sesión", () => {
  it("renueva una sola vez el token vencido y repite las peticiones", async () => {
    guardarSesion({ accessToken: "viejo", usuario: ORGA });
    simularApi({
      "GET /api/juegos": (o) => o.headers.Authorization === "Bearer nuevo" ? [200, []] : [401, {}],
      "POST /api/auth/refresh": [200, { accessToken: "nuevo", usuario: ORGA }]
    });
    await Promise.all([get("/api/juegos"), get("/api/juegos")]);
    expect(llamadas.filter((l) => l.clave === "POST /api/auth/refresh").length).toBe(1);
  });
});

describe("Restricciones por rol", () => {
  const app = (ruta) => h(MemoryRouter, { initialEntries: [ruta] }, h(AuthProvider, null, h(Routes, null,
    h(Route, { path: "/admin/usuarios", element: h(ProtectedRoute, { roles: ["ADMIN"] }, h("p", null, "Usuarios privados")) }),
    h(Route, { path: "/login", element: h("p", null, "Pantalla de login") }))));

  it("envía al login sin sesión", async () => {
    simularApi();
    const view = await render(app("/admin/usuarios"));
    expect(view.container.textContent).toContain("Pantalla de login");
    view.cleanup();
  });

  it("niega usuarios al organizador y los muestra al admin", async () => {
    simularApi({ "POST /api/auth/refresh": [200, { accessToken: "t", usuario: ORGA }] });
    let view = await render(app("/admin/usuarios"));
    expect(view.container.textContent).toContain("Acceso denegado");
    view.cleanup();
    window.fetch.and.callFake(async () => new Response(JSON.stringify({ accessToken: "t", usuario: ADMIN }), { status: 200 }));
    view = await render(app("/admin/usuarios"));
    expect(view.container.textContent).toContain("Usuarios privados");
    view.cleanup();
  });
});

describe("CRUD desde React", () => {
  it("crea un juego enviando el JSON al backend", async () => {
    simularApi({ "POST /api/juegos": [201, { id: 9 }] });
    const view = await render(h(MemoryRouter, { initialEntries: ["/admin/juegos/nuevo"] }, h(Routes, null,
      h(Route, { path: "/admin/juegos/nuevo", element: h(AdminJuegoForm) }), h(Route, { path: "/admin/juegos", element: h("p", null, "Listado") }))));
    await escribir(view.container.querySelector("#nombre"), "Tetris");
    await escribir(view.container.querySelector("#genero"), "Puzzle");
    await escribir(view.container.querySelector("#plataforma"), "PC");
    await esperar(() => view.container.querySelector("form").requestSubmit());
    expect(JSON.parse(llamadas.find((l) => l.clave === "POST /api/juegos").body)).toEqual({ nombre: "Tetris", genero: "Puzzle", plataforma: "PC" });
    expect(view.container.textContent).toContain("Listado");
    view.cleanup();
  });

  it("muestra los errores de validación bajo cada campo", async () => {
    simularApi({ "POST /api/juegos": [400, { error: "Datos invalidos", campos: { nombre: "El nombre es obligatorio" } }] });
    const view = await render(h(MemoryRouter, null, h(AdminJuegoForm)));
    await esperar(() => view.container.querySelector("form").requestSubmit());
    expect(view.container.querySelector("#nombre").classList).toContain("is-invalid");
    expect(view.container.textContent).toContain("El nombre es obligatorio");
    view.cleanup();
  });

  it("lista torneos y muestra el 409 al eliminar uno con inscripciones", async () => {
    spyOn(window, "confirm").and.returnValue(true);
    simularApi({ "GET /api/torneos": [200, [TORNEO]], "DELETE /api/torneos/3": [409, { error: "No se puede eliminar: el torneo tiene inscripciones, partidas o patrocinadores" }] });
    const view = await render(h(MemoryRouter, null, h(AdminTorneos)));
    expect(view.container.textContent).toContain("Copa");
    await esperar(() => [...view.container.querySelectorAll("button")].find((b) => b.textContent === "Eliminar").click());
    expect(view.container.textContent).toContain("No se puede eliminar");
    view.cleanup();
  });
});
