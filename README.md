# ArenaGG - Frontend

Aplicación React para gestionar torneos de eSports. Examen de Desarrollo Fullstack II.
Integrantes: Renato Cornejo y Boris Ortega.

## Ejecutar
Requisitos: Node.js 20 o superior y el backend `arenagg-backend` corriendo en `http://localhost:8080`.

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`. El puerto es fijo porque el CORS del backend solo acepta ese origen.

## Usuarios de demostración
| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@arena.cl` | `Admin123` |
| Organizador | `organizador@arena.cl` | `Orga123` |

## Estructura
| Carpeta | Contenido |
|---|---|
| `src/services/` | `api.js` (fetch y token) y un archivo por entidad |
| `src/pages/` | Páginas públicas y, por entidad, `Admin<Entidad>.jsx` (listado) y `Admin<Entidad>Form.jsx` (crear y editar) |
| `src/components/` | `Layout`, `ProtectedRoute`, `Estado`, `TorneoCard` |

## Entidades con CRUD desde el panel
Juegos, sedes, torneos, equipos, jugadores, inscripciones, partidas, patrocinadores y usuarios (solo administrador).

## Pruebas
```bash
npm test
```
