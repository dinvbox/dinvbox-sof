import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiLogOut,
  FiCheck,
  FiUser,
  FiDollarSign,
  FiGlobe,
  FiCamera,
  FiMail,
} from "react-icons/fi";
import Loader from "./Loader";

// URL de tu backend (usa HTTPS en producción)
const BACKEND_URL = "https://uniclick-backend.onrender.com";

// Función para construir la URL completa del avatar
const buildFullAvatarUrl = (partialUrl) => {
  if (!partialUrl) return "";
  if (
    partialUrl.startsWith("http://") ||
    partialUrl.startsWith("https://") ||
    partialUrl.startsWith("data:")
  ) {
    return partialUrl;
  }
  return `${BACKEND_URL}/${partialUrl}`;
};

// Función auxiliar para obtener headers de autenticación (si existe token)
const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const WebInterface = ({ onBack, userProfile, setUserProfile }) => {
  const navigate = useNavigate(); // Para navegar a "/panel" si no hay onBack

  // ----------------------------------------------------------
  // 1) Loader y fallback
  // ----------------------------------------------------------
  const [showLoader, setShowLoader] = useState(true);

  // Si llega userProfile, esperamos 500ms y quitamos loader
  useEffect(() => {
    if (userProfile) {
      const timer = setTimeout(() => {
        setShowLoader(false);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [userProfile]);

  // Si NO llega userProfile tras 3s, quitamos loader (fallback)
  useEffect(() => {
    let fallbackTimer;
    if (!userProfile) {
      fallbackTimer = setTimeout(() => {
        setShowLoader(false);
      }, 3000);
    }
    return () => {
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [userProfile]);

  // ----------------------------------------------------------
  // 2) Estados internos
  // ----------------------------------------------------------
  const [activeSection, setActiveSection] = useState("Perfil del Usuario");
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("Español");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(false);

  // Referencia para el input de imagen
  const fileInputRef = useRef(null);

  // ----------------------------------------------------------
  // 3) Estado local para edición del perfil
  // ----------------------------------------------------------
  // Se inicializa con userProfile + avatar en localStorage
  const [tempUserProfile, setTempUserProfile] = useState(() => {
    const storedAvatar = localStorage.getItem("avatarUrl");
    if (!userProfile) {
      // Si userProfile es null, iniciamos algo por defecto
      return {
        name: "",
        username: "",
        avatar: storedAvatar || "/img/User.png",
        email: "",
      };
    }
    return {
      ...userProfile,
      avatar: storedAvatar || userProfile.avatar,
    };
  });

  // Si userProfile cambia (otro usuario, logout/login), actualizar
  useEffect(() => {
    if (!userProfile || !userProfile.id) return;
    const storedAvatar = localStorage.getItem("avatarUrl");
    setTempUserProfile((prev) => ({
      ...prev,
      ...userProfile,
      avatar: storedAvatar || userProfile.avatar,
    }));
  }, [userProfile?.id]);

  // ----------------------------------------------------------
  // 4) Cerrar sesión
  // ----------------------------------------------------------
  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    try {
      if (token) {
        await axios.get(`${BACKEND_URL}/logout`, {
          withCredentials: true,
          headers: getAuthHeaders(),
        });
      }
      // Limpiar datos almacenados
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("avatarUrl");
      // Redirigir al login
      window.location.href = "/";
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
      setErrorMessage("Error al cerrar sesión");
    }
  };

  // ----------------------------------------------------------
  // 5) Sidebar interno
  // ----------------------------------------------------------
  const sidebarItems = [
    { title: "Perfil del Usuario", icon: <FiUser /> },
    { title: "Suscripciones", icon: <FiDollarSign /> },
    { title: "Idioma", icon: <FiGlobe /> },
  ];

  // ----------------------------------------------------------
  // 6) Idiomas disponibles
  // ----------------------------------------------------------
  const languages = ["Español", "Inglés", "Chino"];

  // ----------------------------------------------------------
  // 7) Manejo de la imagen de perfil
  // ----------------------------------------------------------
  // Soporta cualquier imagen (GIF, PNG, JPG, etc.) sin restricciones
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setTempUserProfile((prev) => ({
        ...prev,
        avatar: reader.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  // ----------------------------------------------------------
  // 8) Guardar configuración del perfil
  // ----------------------------------------------------------
  const handleSaveSettings = async () => {
    // Limpiar error previo
    setErrorMessage("");
    setIsSaving(true);

    try {
      const headers = getAuthHeaders();
      const payload = {
        nombre: tempUserProfile.name || "",
        username: tempUserProfile.username || "",
        avatar_url: tempUserProfile.avatar || "",
        email: tempUserProfile.email || "",
      };

      console.log("Payload a enviar:", payload);

      // Validación básica de email
      if (payload.email && !payload.email.includes("@")) {
        setErrorMessage("Por favor ingresa un correo válido");
        return;
      }

      // Modo invitado si no hay token
      if (!headers.Authorization) {
        console.warn("No se encontró token. Operando en modo invitado.");
        setIsGuestMode(true);

        // Actualizamos userProfile en el padre
        setUserProfile((prev) => ({
          ...prev,
          ...tempUserProfile,
        }));
        // Guardar la imagen en localStorage
        localStorage.setItem("avatarUrl", tempUserProfile.avatar);

        setShowSaveSuccess(true);
        setTimeout(() => setShowSaveSuccess(false), 3000);
        return;
      }

      // Si sí hay token, llamamos al backend
      const { data } = await axios.post(`${BACKEND_URL}/api/update_profile`, payload, {
        withCredentials: true,
        headers,
      });

      if (data && data.user) {
        // Actualizar el perfil global
        setUserProfile({
          id: data.user.id,
          name: data.user.full_name,
          username: data.user.username,
          avatar: data.user.avatar_url,
          email: data.user.email,
        });

        // Actualizar también el perfil temporal
        setTempUserProfile({
          id: data.user.id,
          name: data.user.full_name,
          username: data.user.username,
          avatar: data.user.avatar_url,
          email: data.user.email,
        });
      }

      // Guardar la imagen en localStorage
      localStorage.setItem("avatarUrl", tempUserProfile.avatar);

      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error al guardar configuración:", err);
      setErrorMessage("Error al guardar la configuración");
    } finally {
      setIsSaving(false);
    }
  };

  // ----------------------------------------------------------
  // 9) Cambio de idioma
  // ----------------------------------------------------------
  const handleLanguageSelect = (lang) => {
    setSelectedLanguage(lang);
    // Al cambiar idioma, guardamos config (para simular persistencia)
    handleSaveSettings();
  };

  // ----------------------------------------------------------
  // 10) Secciones
  // ----------------------------------------------------------
  // 10.1 Perfil de Usuario
  const UserProfileSection = () => (
    <div className="p-6">
      <div className="bg-white rounded-lg p-6 border border-gray-300">
        <div className="flex flex-col items-center mb-6">
          <div className="relative">
            <img
              src={
                tempUserProfile.avatar
                  ? buildFullAvatarUrl(tempUserProfile.avatar)
                  : "/img/User.png"
              }
              alt="Avatar del Usuario"
              className="w-32 h-32 rounded-full object-cover border-2 border-gray-300"
            />
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageChange}
              className="hidden"
              // Se permite cualquier tipo de imagen
              accept="image/*"
            />
            <button
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-0 right-0 bg-[#9133e8] text-white p-2 rounded-full hover:bg-[#8023d0] transition-colors"
            >
              <FiCamera />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre Completo
            </label>
            <input
              type="text"
              value={tempUserProfile.name || ""}
              onChange={(e) =>
                setTempUserProfile((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#9133e8] focus:border-[#9133e8]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre de Usuario
            </label>
            <input
              type="text"
              value={tempUserProfile.username || ""}
              onChange={(e) =>
                setTempUserProfile((prev) => ({
                  ...prev,
                  username: e.target.value,
                }))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#9133e8] focus:border-[#9133e8]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correo Electrónico
            </label>
            <div className="relative">
              <input
                type="email"
                value={tempUserProfile.email || ""}
                onChange={(e) =>
                  setTempUserProfile((prev) => ({
                    ...prev,
                    email: e.target.value,
                  }))
                }
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-[#9133e8] focus:border-[#9133e8]"
              />
              <FiMail className="absolute left-3 top-3 text-gray-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // 10.2 Suscripciones
  const SubscriptionsSection = () => (
    <div className="p-6">
      <div className="bg-white rounded-lg p-6 border border-gray-300">
        <h2 className="text-2xl font-semibold mb-4">Suscripción Actual</h2>
        <div className="mb-6">
          <div className="text-4xl font-bold text-[#9133e8] mb-2">
            $15<span className="text-lg text-gray-500">/usuario/mes</span>
          </div>
          <p className="text-gray-600">Próxima renovación: 1 de Enero de 2025</p>
        </div>
        <button
          onClick={() => {
            window.location.href = "https://buy.stripe.com/dR6041gAx19M2VW8x0";
          }}
          className="bg-[#9133e8] text-white px-6 py-2 rounded-lg hover:bg-[#8023d0] transition-colors"
        >
          Actualizar Suscripción
        </button>
      </div>
    </div>
  );

  // 10.3 Idioma
  const LanguageSection = () => (
    <div className="p-6">
      <div className="bg-white rounded-lg p-6 border border-gray-300">
        <h2 className="text-2xl font-semibold mb-6">Preferencias de Idioma</h2>
        <div className="space-y-4">
          {languages.map((lang, index) => (
            <button
              key={index}
              onClick={() => handleLanguageSelect(lang)}
              className={`w-full text-left px-4 py-3 rounded-lg border ${
                selectedLanguage === lang
                  ? "border-[#9133e8] bg-[#9133e8]/10"
                  : "border-gray-300"
              } hover:border-[#9133e8] transition-colors flex justify-between items-center`}
            >
              <span>{lang}</span>
              {selectedLanguage === lang && (
                <FiCheck className="text-[#9133e8]" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // ----------------------------------------------------------
  // 11) Render final
  // ----------------------------------------------------------
  return (
    <div className="relative">
      {/* Capa del Loader (fade out si userProfile existe o pasa el fallback) */}
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-white transition-opacity duration-500 ${
          showLoader ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <Loader />
      </div>

      {/* Contenido principal */}
      <div
        className={`h-screen flex flex-col bg-gray-100 transition-opacity duration-500 ${
          showLoader ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        {/* BANNER DE ERROR */}
        {errorMessage && (
          <div className="bg-red-100 text-red-700 p-3 text-center">
            {errorMessage}
          </div>
        )}

        {/* BANNER MODO INVITADO */}
        {isGuestMode && (
          <div className="bg-yellow-100 text-yellow-700 p-3 text-center">
            Estás en modo invitado. Los cambios no se guardarán en el servidor.
          </div>
        )}

        {/* Header fijo */}
        <header className="sticky top-0 z-40 bg-white border-b border-gray-300 px-6 py-4 flex items-center justify-between">
          {/* Botón "Regresar" o "Regresar al Panel" */}
          {onBack ? (
            <button
              className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
              onClick={onBack}
            >
              <FiArrowLeft size={24} />
              <span className="hidden lg:inline">Regresar</span>
            </button>
          ) : (
            <button
              className="text-gray-600 hover:text-gray-900 flex items-center gap-2"
              onClick={() => navigate("/dashboard")}
            >
              <FiArrowLeft size={24} />
              <span className="hidden lg:inline"></span>
            </button>
          )}

          <h1 className="text-xl font-semibold hidden lg:block">
            {activeSection}
          </h1>
          <button
            className="text-red-600 hover:text-red-900 flex items-center gap-2"
            onClick={handleLogout}
          >
            <FiLogOut />
            <span className="hidden lg:inline">Cerrar Sesión</span>
          </button>
        </header>

        {/* Contenedor principal con Sidebar interno */}
        <div className="flex flex-1 overflow-hidden">
          <aside className="flex-shrink-0 bg-white border-r border-gray-300 h-full overflow-y-auto">
            <nav className="flex flex-col">
              {sidebarItems.map((item) => (
                <button
                  key={item.title}
                  onClick={() => setActiveSection(item.title)}
                  className={`flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                    activeSection === item.title
                      ? "bg-[#9133e8]/10 text-[#9133e8] border-l-4 border-[#9133e8]"
                      : "text-gray-600"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="hidden lg:inline">{item.title}</span>
                </button>
              ))}
            </nav>
          </aside>

          <main className="flex-1 overflow-y-auto">
            <h1 className="text-xl font-semibold p-4 lg:hidden">
              {activeSection}
            </h1>
            {activeSection === "Perfil del Usuario" && <UserProfileSection />}
            {activeSection === "Suscripciones" && <SubscriptionsSection />}
            {activeSection === "Idioma" && <LanguageSection />}
          </main>
        </div>

        {/* Barra inferior con botón Guardar Configuración */}
        <div className="sticky bottom-0 w-full bg-white border-t border-gray-300 p-4">
          <div className="flex justify-center lg:justify-end">
            <button
              onClick={handleSaveSettings}
              disabled={isSaving} // Deshabilitar mientras se guarda
              className={`px-6 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                isSaving
                  ? "bg-gray-400 cursor-not-allowed text-white"
                  : "bg-[#9133e8] text-white hover:bg-[#8023d0]"
              }`}
            >
              {isSaving ? (
                // Pequeño loader en el botón
                <Loader small />
              ) : showSaveSuccess ? (
                <>
                  <FiCheck />
                  Guardado Exitosamente
                </>
              ) : (
                "Guardar Configuración"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebInterface;
