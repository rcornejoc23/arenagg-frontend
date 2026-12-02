import { createContext, useContext, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { escucharSesion } from "./services/api";
import { login, logout, recuperarSesion } from "./services/auth";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Torneos from "./pages/Torneos";
import TorneoDetalle from "./pages/TorneoDetalle";
import Equipos from "./pages/Equipos";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import AdminJuegos from "./pages/AdminJuegos";
import AdminJuegoForm from "./pages/AdminJuegoForm";
import AdminSedes from "./pages/AdminSedes";
import AdminSedeForm from "./pages/AdminSedeForm";
import AdminTorneos from "./pages/AdminTorneos";
import AdminTorneoForm from "./pages/AdminTorneoForm";
import AdminEquipos from "./pages/AdminEquipos";
import AdminEquipoForm from "./pages/AdminEquipoForm";
import AdminJugadores from "./pages/AdminJugadores";
import AdminJugadorForm from "./pages/AdminJugadorForm";
import AdminInscripciones from "./pages/AdminInscripciones";
import AdminInscripcionForm from "./pages/AdminInscripcionForm";
import AdminPartidas from "./pages/AdminPartidas";
import AdminPartidaForm from "./pages/AdminPartidaForm";
import AdminPatrocinadores from "./pages/AdminPatrocinadores";
import AdminPatrocinadorForm from "./pages/AdminPatrocinadorForm";
import AdminUsuarios from "./pages/AdminUsuarios";
import AdminUsuarioForm from "./pages/AdminUsuarioForm";

const AuthContext = createContext(null);
// Roles que pueden administrar torneos; usuarios es solo para ADMIN
const GESTION = ["ADMIN", "ORGANIZADOR"];

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  // api.js avisa cuando la sesión se inicia, se renueva o expira
  useEffect(() => {
    escucharSesion(setSession);
    recuperarSesion().finally(() => setCargandoSesion(false));
    return () => escucharSesion(() => {});
  }, []);

  const signOut = async () => {
    try {
      await logout();
    } catch (error) {
      window.alert(`No se pudo cerrar la sesión. ${error.message}`);
    }
  };

  return <AuthContext.Provider value={{ session, cargandoSesion, signIn: login, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export default function App() {
  return <BrowserRouter><AuthProvider><Layout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/torneos" element={<Torneos />} />
    <Route path="/torneos/:id" element={<TorneoDetalle />} />
    <Route path="/equipos" element={<Equipos />} />
    <Route path="/login" element={<Login />} />
    <Route path="/admin" element={<ProtectedRoute roles={GESTION}><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/juegos" element={<ProtectedRoute roles={GESTION}><AdminJuegos /></ProtectedRoute>} />
    <Route path="/admin/juegos/nuevo" element={<ProtectedRoute roles={GESTION}><AdminJuegoForm /></ProtectedRoute>} />
    <Route path="/admin/juegos/:id/editar" element={<ProtectedRoute roles={GESTION}><AdminJuegoForm /></ProtectedRoute>} />
    <Route path="/admin/sedes" element={<ProtectedRoute roles={GESTION}><AdminSedes /></ProtectedRoute>} />
    <Route path="/admin/sedes/nuevo" element={<ProtectedRoute roles={GESTION}><AdminSedeForm /></ProtectedRoute>} />
    <Route path="/admin/sedes/:id/editar" element={<ProtectedRoute roles={GESTION}><AdminSedeForm /></ProtectedRoute>} />
    <Route path="/admin/torneos" element={<ProtectedRoute roles={GESTION}><AdminTorneos /></ProtectedRoute>} />
    <Route path="/admin/torneos/nuevo" element={<ProtectedRoute roles={GESTION}><AdminTorneoForm /></ProtectedRoute>} />
    <Route path="/admin/torneos/:id/editar" element={<ProtectedRoute roles={GESTION}><AdminTorneoForm /></ProtectedRoute>} />
    <Route path="/admin/equipos" element={<ProtectedRoute roles={GESTION}><AdminEquipos /></ProtectedRoute>} />
    <Route path="/admin/equipos/nuevo" element={<ProtectedRoute roles={GESTION}><AdminEquipoForm /></ProtectedRoute>} />
    <Route path="/admin/equipos/:id/editar" element={<ProtectedRoute roles={GESTION}><AdminEquipoForm /></ProtectedRoute>} />
    <Route path="/admin/jugadores" element={<ProtectedRoute roles={GESTION}><AdminJugadores /></ProtectedRoute>} />
    <Route path="/admin/jugadores/nuevo" element={<ProtectedRoute roles={GESTION}><AdminJugadorForm /></ProtectedRoute>} />
    <Route path="/admin/jugadores/:id/editar" element={<ProtectedRoute roles={GESTION}><AdminJugadorForm /></ProtectedRoute>} />
    <Route path="/admin/inscripciones" element={<ProtectedRoute roles={GESTION}><AdminInscripciones /></ProtectedRoute>} />
    <Route path="/admin/inscripciones/nuevo" element={<ProtectedRoute roles={GESTION}><AdminInscripcionForm /></ProtectedRoute>} />
    <Route path="/admin/inscripciones/:id/editar" element={<ProtectedRoute roles={GESTION}><AdminInscripcionForm /></ProtectedRoute>} />
    <Route path="/admin/partidas" element={<ProtectedRoute roles={GESTION}><AdminPartidas /></ProtectedRoute>} />
    <Route path="/admin/partidas/nuevo" element={<ProtectedRoute roles={GESTION}><AdminPartidaForm /></ProtectedRoute>} />
    <Route path="/admin/partidas/:id/editar" element={<ProtectedRoute roles={GESTION}><AdminPartidaForm /></ProtectedRoute>} />
    <Route path="/admin/patrocinadores" element={<ProtectedRoute roles={GESTION}><AdminPatrocinadores /></ProtectedRoute>} />
    <Route path="/admin/patrocinadores/nuevo" element={<ProtectedRoute roles={GESTION}><AdminPatrocinadorForm /></ProtectedRoute>} />
    <Route path="/admin/patrocinadores/:id/editar" element={<ProtectedRoute roles={GESTION}><AdminPatrocinadorForm /></ProtectedRoute>} />
    <Route path="/admin/usuarios" element={<ProtectedRoute roles={["ADMIN"]}><AdminUsuarios /></ProtectedRoute>} />
    <Route path="/admin/usuarios/nuevo" element={<ProtectedRoute roles={["ADMIN"]}><AdminUsuarioForm /></ProtectedRoute>} />
    <Route path="/admin/usuarios/:id/editar" element={<ProtectedRoute roles={["ADMIN"]}><AdminUsuarioForm /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Layout></AuthProvider></BrowserRouter>;
}
