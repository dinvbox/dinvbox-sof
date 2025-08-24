// src/App.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';

// Componentes
import Sidebar from './components/Sidebar';
import VoiceProfileDashboard from './components/VoiceProfileDashboard';
import WebInterface from './components/WebInterface';
import Calendar from './components/Calendar';
import TrainingPanel from './components/TrainingPanel';
import Estadisticas from './components/Estadisticas';
import Tutoriales from './components/Tutoriales';
import AuthForms from './components/AuthForms';
import ChatInterface from './components/ChatInterface';
import CandidateManagement from './components/CandidateManagement';
import PrivateRoute from './components/PrivateRoute';

// Context (si lo usas)
import { ModelsProvider } from './context/ModelsContext';

// URL de tu backend
const BACKEND_URL = 'https://uniclick-backend.onrender.com'; // Ajusta según tu caso

/* Layout con Sidebar */
const SidebarLayout = ({ userProfile, setUserProfile }) => (
  <div className="">
    {/* Se pasa userProfile y setUserProfile al Sidebar */}
    <Sidebar userProfile={userProfile} setUserProfile={setUserProfile} />
    <div style={{ margin: 0, padding: 0, flex: 1 }}>
      <Outlet />
    </div>
  </div>
);

/* Layout full-screen (sin Sidebar) */
const FullScreenLayout = () => (
  <div className="w-full h-full min-h-screen bg-gray-50">
    <Outlet />
  </div>
);

function App() {
  // Estado global para almacenar el perfil de usuario.
  // Así evitamos que WebInterface (y otros componentes) muestren "Cargando..." por falta de userProfile.
  const [userProfile, setUserProfile] = useState(null);

  // Efecto: obtener el perfil de usuario si existe token
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      // Si no hay token, puedes dejar userProfile en null
      // o asignar un "modo invitado" si así lo deseas.
      return;
    }

    axios
      .get(`${BACKEND_URL}/api/user`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      })
      .then((res) => {
        if (res.data && res.data.user) {
          setUserProfile(res.data.user);
        }
      })
      .catch((error) => {
        console.error('Error al obtener el perfil de usuario:', error);
        // Si ocurre un 401 o similar, userProfile se quedará en null
      });
  }, []);

  return (
    <ModelsProvider>
      <Router>
        <Routes>
          {/* Ruta raíz: login/registro */}
          <Route path="/" element={<AuthForms />} />

          {/* Rutas protegidas (requieren autenticación) */}
          <Route element={<PrivateRoute />}>
            {/* Layout con Sidebar */}
            <Route
              element={
                <SidebarLayout
                  userProfile={userProfile}
                  setUserProfile={setUserProfile}
                />
              }
            >
              {/* Rutas internas dentro de /panel */}
              <Route path="/dashboard" element={<Outlet />}>
                {/* Al visitar sin subruta, el Sidebar se encarga de mostrar la vista predeterminada (por ejemplo, dashboard) */}
                <Route path="estadisticas" element={<Estadisticas />} />
                <Route path="tutorials" element={<Tutoriales />} />
                <Route path="calendar" element={<Calendar />} />
                <Route path="voice-profile" element={<VoiceProfileDashboard />} />
              </Route>
            </Route>

            {/* Rutas de pantalla completa (sin Sidebar) */}
            <Route element={<FullScreenLayout />}>
              <Route path="/chat" element={<ChatInterface />} />
              <Route path="/leads" element={<CandidateManagement />} />
              <Route path="/training" element={<TrainingPanel />} />

              {/* WebInterface actualizado sin dependencia del enrutamiento interno */}
              <Route
                path="/settings"
                element={
                  <WebInterface
                    userProfile={userProfile}
                    setUserProfile={setUserProfile}
                  />
                }
              />
            </Route>
          </Route>

          {/* Fallback si ninguna ruta coincide */}
          <Route path="*" element={<AuthForms />} />
        </Routes>
      </Router>
    </ModelsProvider>
  );
}

export default App;
