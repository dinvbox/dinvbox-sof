/************************************************************************
 * EJEMPLO COMPLETO (ACTUALIZADO):
 *  - Lógica multi-usuario con WhatsApp Web.js
 *  - Conexión a DB (Postgres / Supabase)
 *  - IA con OpenAI
 *  - Visión por Google Cloud Vision
 *  - Registro e inicio de sesión (JWT)
 *  - Login con Google (Passport + OAuth2)
 *  - Manejo de sesiones para Google
 *  - Configuración CORS para producción
 *  - Endpoint para cambiar avatar (imagen base64)
 *  - Emite evento "profile-updated" al actualizar perfil
 *  - Soporta GIF en avatar
 *  - Permite actualizar email en /api/update_profile (opcional)
 *  - Endpoint /api/validate-token para evitar error 404
 *  - (NUEVO) Endpoints de calendario (bulk insert + listar)
 *  - (NUEVO) Ejemplo de buildCalendarSummary para la IA
 *  - (NUEVO) Funcionalidad dual para IA:
 *         • Personalidad específica por conversación (si se asigna)
 *         • Personalidad global que se aplica a todos los contactos sin personalidad específica
 ************************************************************************/

import React, { useState, useEffect, useRef } from "react";
import {
  FiHome,
  FiUsers,
  FiBriefcase,
  FiBook,
  FiUser,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiAward,
  FiEdit2,
  FiGlobe,
  FiBell,
  FiMessageSquare,
  FiCheckSquare,
} from "react-icons/fi";
import {
  FaChevronLeft,
  FaChevronRight,
  FaCheck,
  FaArrowLeft,
  FaTimes,
} from "react-icons/fa";
import { IoSend } from "react-icons/io5";
// import { MdKeyboardVoice } from "react-icons/md"; // Ícono antiguo (micrófono)
import { BsFolderPlus } from "react-icons/bs";
import { Icon } from "@iconify/react"; // Para usar iconos de Iconify

// ───────────────────────────────────────────────────────────────────────────
// 1. URL de tu backend (sin cambios):
// ───────────────────────────────────────────────────────────────────────────
const BACKEND_URL = "https://uniclick-backend.onrender.com";

/** 
 * getAuthHeaders:
 *  Lee el token guardado en localStorage y retorna el objeto con el header Authorization.
 *  Si no hay token, retorna un objeto vacío.
 */
function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** 
 * Conversiones de categorías entre la base de datos y el frontend
 */
function dbToFrontendCategory(dbCategory) {
  if (dbCategory === "Personal") return "Creala";
  return dbCategory;
}
function frontendToDbCategory(frontendCategory) {
  if (frontendCategory === "Creala") return "Personal";
  return frontendCategory;
}

// Constantes de categorías (sin cambios)
const CATEGORIES = [
  { name: "Familiar", image: "img/Familiar.webp" },
  { name: "Amigable", image: "img/Social.webp" },
  { name: "Empresarial", image: "img/Emprearial.webp" },
  { name: "Formal", image: "img/Personal.webp" },
  { name: "Creala", image: "img/Creala.webp" },
];

// Colores e íconos por categoría (sin cambios)
const CATEGORY_COLORS = [
  {
    type: "Familiar",
    icon: FiHome,
    color: "bg-gradient-to-r from-blue-400 to-blue-600",
  },
  {
    type: "Amigable",
    icon: FiUsers,
    color: "bg-gradient-to-r from-green-400 to-green-600",
  },
  {
    type: "Empresarial",
    icon: FiBriefcase,
    color: "bg-gradient-to-r from-purple-400 to-purple-600",
  },
  {
    type: "Formal",
    icon: FiBook,
    color: "bg-gradient-to-r from-yellow-400 to-yellow-600",
  },
  {
    type: "Creala",
    icon: FiUser,
    color: "bg-gradient-to-r from-red-400 to-red-600",
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   ChatInputSection (componente para enviar mensajes y archivos)
───────────────────────────────────────────────────────────────────────────── */
const ChatInputSection = ({
  message,
  setMessage,
  handleSubmit,
  side,
  leftSelectedMedia,
  rightSelectedMedia,
  handleMediaUpload,
  handleVoiceTranscription,
  removeMedia,
}) => {
  const fileInputRef = useRef(null);
  const selectedMedia = side === "left" ? leftSelectedMedia : rightSelectedMedia;

  const placeholder =
    side === "left"
      ? "Aquí puedes escribir una instrucción para tu personalidad..."
      : "Aquí puedes escribir y probar, por ejemplo: Hola...";

  // ─────────────────────────────────────────────────────────────────
  // NUEVO: Manejo de pop-up para solicitar el teléfono
  // ─────────────────────────────────────────────────────────────────
  const [showPhonePopup, setShowPhonePopup] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");

  // Función para obtener la bandera según el prefijo
  const getFlagFromNumber = (num) => {
    if (!num) return "";
    if (num.startsWith("+52")) return "🇲🇽";
    if (num.startsWith("+34")) return "🇪🇸";
    if (num.startsWith("+1")) return "🇺🇸";
    return "🌐";
  };

  const handleOpenPhonePopup = () => {
    setShowPhonePopup(true);
  };
  const handleClosePhonePopup = () => {
    setShowPhonePopup(false);
    setPhoneNumber("");
  };
  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    alert(`Número de teléfono ingresado: ${phoneNumber}`);
    setShowPhonePopup(false);
    setPhoneNumber("");
  };

  return (
    <div className="p-6 border-t border-gray-200 bg-white relative">
      {selectedMedia && selectedMedia.length > 0 && (
        <div className="mb-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {selectedMedia.map((media, index) => (
            <div key={index} className="relative">
              {media.type === "image" && (
                <img
                  src={`data:image/png;base64,${media.data}`}
                  alt={`Selected ${index + 1}`}
                  className="w-full h-20 object-cover rounded-lg"
                />
              )}
              {media.type === "audio" && (
                <div className="w-full h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                  <p className="text-xs text-center p-2">Audio adjunto</p>
                </div>
              )}
              <button
                onClick={() => removeMedia(index, side)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
              >
                <FaTimes size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-center space-x-2">
        <div className="flex space-x-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => handleMediaUpload(e, side)}
            accept="image/*,audio/*"
            multiple
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            className="bg-white text-gray-800 p-2 sm:p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all duration-300 shadow-sm"
          >
            <BsFolderPlus className="text-xl" />
          </button>

          <button
            type="button"
            onClick={handleOpenPhonePopup}
            className="bg-white text-gray-800 p-2 sm:p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all duration-300 shadow-sm"
          >
            <Icon icon="fluent:call-16-regular" width="24" height="24" />
          </button>
        </div>

        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={placeholder}
          className="flex-1 p-3 sm:p-4 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-gray-300 focus:ring-2 focus:ring-gray-100 text-gray-800 placeholder-gray-400"
        />

        <button
          type="submit"
          className="bg-white text-gray-800 p-2 sm:p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all duration-300 shadow-sm"
        >
          <IoSend className="text-xl" />
        </button>
      </form>

      {showPhonePopup && (
        <div className="fixed inset-0 z-[999] bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm relative shadow-lg">
            <button
              onClick={handleClosePhonePopup}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition"
            >
              <FaTimes />
            </button>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Ingresa tu número de teléfono
            </h2>
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2 text-sm">
                  Número (ej: +52..., +34..., +1...)
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:border-purple-500"
                  required
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">
                  {getFlagFromNumber(phoneNumber)}
                </span>
                <span className="text-gray-600 text-sm">
                  Prefijo detectado
                </span>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleClosePhonePopup}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-500 text-white font-semibold rounded-lg hover:bg-purple-600 transition"
                >
                  Aceptar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   ContenderCarousel (Selección de personalidad, sin cambios importantes)
───────────────────────────────────────────────────────────────────────────── */
const ContenderCarousel = ({ onStart, selectedId, setSelectedId, personalities }) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isTablet, setIsTablet] = useState(
    window.innerWidth >= 768 && window.innerWidth < 1024
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const personalityByCategory = {};
  personalities.forEach((p) => {
    personalityByCategory[p.category] = p;
  });

  const contenders = CATEGORIES.map((cat) => {
    const existing = personalityByCategory[cat.name];
    return {
      name: cat.name,
      image: cat.image,
      role: `Imagina la personalidad ${cat.name}`,
      personalityId: existing ? existing.id : null,
      description: existing
        ? existing.instrucciones || "Personalidad ya creada. ¡Puedes entrenarla!"
        : "No hay personalidad creada aún. Presiona para crear."
    };
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? contenders.length - 1 : prev - 1));
  };
  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === contenders.length - 1 ? 0 : prev + 1));
  };

  const visibleContenders = () => {
    if (contenders.length <= 3) return contenders;
    const items = [];
    for (let i = 0; i < 3; i++) {
      const idx = (currentIndex + i) % contenders.length;
      items.push(contenders[idx]);
    }
    return items;
  };

  const handleContenderClick = (contender, index) => {
    const idOrName = contender.personalityId || contender.name;
    setSelectedId(selectedId === idOrName ? null : idOrName);
    if (contenders.length > 3) {
      if (index === 0) prevSlide();
      if (index === 2) nextSlide();
    }
  };

  const StartButton = ({ className = "", onClick }) => (
    <button
      onClick={onClick}
      className={`bg-purple-600 text-white px-8 py-4 rounded-full border-2 border-purple-600 hover:bg-purple-700 transition-all duration-300 whitespace-nowrap ${className}`}
    >
      Empecemos a ajustar tu personalidad
    </button>
  );

  const handleStart = () => {
    const chosen = contenders.find((c) => {
      const idOrName = c.personalityId || c.name;
      return idOrName === selectedId;
    });
    if (!chosen) return;
    if (typeof chosen !== "string" && chosen.personalityId) {
      const found = personalities.find((p) => p.id === chosen.personalityId);
      if (found) onStart(found);
    } else {
      onStart(chosen.name);
    }
  };

  const DesktopView = () => (
    <>
      <div className="flex justify-center items-center gap-6 transition-all duration-500 ease-in-out">
        {visibleContenders().map((contender, index) => {
          const idOrName = contender.personalityId || contender.name;
          const isSelected = selectedId === idOrName;
          return (
            <div
              key={contender.name}
              onClick={() => handleContenderClick(contender, index)}
              className="transform transition-all duration-300 cursor-pointer"
            >
              <div
                className={`bg-white rounded-xl overflow-hidden border-2 transition-colors duration-300 ${
                  isSelected ? "border-green-500" : "border-gray-300 hover:border-gray-400"
                }`}
                style={{ width: "300px", height: "480px" }}
              >
                <div className="relative h-64">
                  <img
                    src={contender.image}
                    alt={contender.name}
                    className={`w-full h-full object-cover transition-all duration-300 ${
                      isSelected ? "blur-sm" : ""
                    }`}
                  />
                  {isSelected && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="bg-green-500 rounded-full p-4">
                        <FaCheck className="text-white text-3xl" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6 h-[calc(480px-256px)] overflow-hidden">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {contender.name}
                  </h3>
                  <p className="text-blue-600 font-semibold mb-2">
                    {contender.role}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {contender.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {contenders.length > 3 && (
        <div className="flex justify-center items-center gap-4 mt-8">
          <button
            onClick={prevSlide}
            className="bg-white p-3 rounded-full border-2 border-gray-300 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <FaChevronLeft className="text-gray-600 text-xl" />
          </button>
          <button
            onClick={nextSlide}
            className="bg-white p-3 rounded-full border-2 border-gray-300 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <FaChevronRight className="text-gray-600 text-xl" />
          </button>
        </div>
      )}

      {selectedId && (
        <div className="mt-8">
          <StartButton onClick={handleStart} />
        </div>
      )}
    </>
  );

  const TabletView = () => (
    <div className="w-full max-w-7xl mx-auto">
      <div className="grid grid-cols-2 gap-6">
        {contenders.map((contender) => {
          const idOrName = contender.personalityId || contender.name;
          const isSelected = selectedId === idOrName;
          return (
            <div
              key={contender.name}
              className="bg-white rounded-xl overflow-hidden border-2 border-gray-200 hover:border-gray-400 transition-all duration-300 cursor-pointer"
              onClick={() => setSelectedId(isSelected ? null : idOrName)}
            >
              <div className="flex flex-col">
                <div className="relative h-48">
                  <img
                    src={contender.image}
                    alt={contender.name}
                    className={`w-full h-full object-cover transition-all duration-300 ${
                      isSelected ? "blur-sm" : ""
                    }`}
                  />
                  {isSelected && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                      <div className="bg-green-500 rounded-full p-3">
                        <FaCheck className="text-white text-2xl" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {contender.name}
                  </h3>
                  <p className="text-blue-600 font-semibold mb-2">
                    {contender.role}
                  </p>
                  <p className="text-gray-600">{contender.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {selectedId && (
        <div className="fixed bottom-8 left-0 right-0 flex justify-center z-50 px-4">
          <StartButton onClick={handleStart} className="shadow-lg" />
        </div>
      )}
    </div>
  );

  const MobileView = () => (
    <div className="w-full max-w-7xl mx-auto">
      <div className="flex flex-col space-y-6">
        {contenders.map((contender) => {
          const idOrName = contender.personalityId || contender.name;
          const isSelected = selectedId === idOrName;
          return (
            <div
              key={contender.name}
              className="bg-white rounded-xl overflow-hidden border-2 border-gray-200 hover:border-gray-400 transition-all duration-300 cursor-pointer"
              onClick={() => setSelectedId(isSelected ? null : idOrName)}
            >
              <div className="flex flex-col md:flex-row">
                <div className="relative w-full md:w-1/3 h-48 md:h-auto">
                  <img
                    src={contender.image}
                    alt={contender.name}
                    className={`w-full h-full object-cover transition-all duration-300 ${
                      isSelected ? "blur-sm" : ""
                    }`}
                  />
                  {isSelected && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                      <div className="bg-green-500 rounded-full p-3">
                        <FaCheck className="text-white text-2xl" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-6 md:w-2/3">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {contender.name}
                  </h3>
                  <p className="text-blue-600 font-semibold mb-2">
                    {contender.role}
                  </p>
                  <p className="text-gray-600">{contender.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {selectedId && (
        <div className="fixed bottom-8 left-0 right-0 flex justify-center z-50 px-4">
          <StartButton onClick={handleStart} className="mx-4 text-sm md:text-base shadow-lg" />
        </div>
      )}
    </div>
  );

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 py-8 flex flex-col justify-center items-center min-h-screen">
      <div className="text-center mb-12 max-w-2xl">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Elige tu personalidad
        </h1>
        <p className="text-lg text-gray-600">
          Selecciona una de las personalidades (Familiar, Amigable, Empresarial, Formal o Creala)
        </p>
      </div>
      {isMobile ? (
        <MobileView />
      ) : isTablet ? (
        <TabletView />
      ) : (
        <DesktopView />
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   ConfigurationPanel (Formulario para crear/editar personalidad)
   Se actualizó:
   - El input de "Sitio Web" ahora es de tipo "text".
   - El campo "Mensaje de Saludo" es opcional (se elimina "required" y se actualiza la etiqueta).
───────────────────────────────────────────────────────────────────────────── */
const ConfigurationPanel = ({ mode, personality, onSave, config, setConfig }) => {
  return (
    <div className="w-full max-w-2xl mx-auto p-6 space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(config);
        }}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-lg font-medium text-purple-700 mb-2">
                Nombre*
              </label>
              <input
                type="text"
                name="nombre"
                value={config.nombre}
                onChange={(e) => setConfig({ ...config, nombre: e.target.value })}
                className="w-full p-3 bg-gray-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
            <div>
              <label className="block text-lg font-medium text-purple-700 mb-2">
                Empresa
              </label>
              <input
                type="text"
                name="empresa"
                value={config.empresa}
                onChange={(e) => setConfig({ ...config, empresa: e.target.value })}
                className="w-full p-3 bg-gray-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-lg font-medium text-purple-700 mb-2">
                Sitio Web
              </label>
              <input
                type="text"
                name="sitioWeb"
                value={config.sitioWeb}
                onChange={(e) => setConfig({ ...config, sitioWeb: e.target.value })}
                className="w-full p-3 bg-gray-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-lg font-medium text-purple-700 mb-2">
                Posición
              </label>
              <input
                type="text"
                name="posicion"
                value={config.posicion}
                onChange={(e) => setConfig({ ...config, posicion: e.target.value })}
                className="w-full p-3 bg-gray-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-lg font-medium text-purple-700 mb-2">
              Instrucciones*
            </label>
            <textarea
              name="instrucciones"
              value={config.instrucciones}
              onChange={(e) =>
                setConfig({ ...config, instrucciones: e.target.value })
              }
              className="w-full p-3 bg-gray-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 min-h-[120px]"
              required
            />
          </div>
          <div>
            <label className="block text-lg font-medium text-purple-700 mb-2">
              Mensaje de Saludo (opcional)
            </label>
            <textarea
              name="saludo"
              value={config.saludo}
              onChange={(e) => setConfig({ ...config, saludo: e.target.value })}
              className="w-full p-3 bg-gray-200 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600 min-h-[80px]"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <button
            type="submit"
            className="flex items-center space-x-2 px-5 py-3 bg-purple-500 text-white rounded-full border-2 border-purple-500 hover:bg-purple-700 transition-all duration-300 text-lg transform hover:scale-105"
          >
            <FaCheck className="w-5 h-5" />
            <span>{mode === "train" ? "Guardar Cambios" : "Crear"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   MessageContent (Muestra texto y media en un mensaje del chat)
───────────────────────────────────────────────────────────────────────────── */
const MessageContent = ({ message }) => (
  <div className="space-y-2">
    {message.content && <p>{message.content}</p>}
    {message.media && message.media.length > 0 && (
      <div className="grid grid-cols-2 gap-2">
        {message.media.map((item, index) => {
          if (item.type === "image") {
            return (
              <img
                key={index}
                src={`data:image/png;base64,${item.data}`}
                alt={`Uploaded content ${index + 1}`}
                className="max-w-full h-auto rounded-lg"
              />
            );
          } else if (item.type === "audio") {
            return (
              <div key={index} className="p-3 bg-gray-100 rounded-lg">
                <p className="text-sm">Audio adjunto</p>
              </div>
            );
          }
          return null;
        })}
      </div>
    )}
  </div>
);

/* ─────────────────────────────────────────────────────────────────────────────
   ChatInterface (Panel de entrenamiento)
───────────────────────────────────────────────────────────────────────────── */
const ChatInterface = ({ onBack, personality, onSave, mode }) => {
  const [leftMessages, setLeftMessages] = useState([]);
  const [rightMessages, setRightMessages] = useState([]);

  const [leftNewMessage, setLeftNewMessage] = useState("");
  const [rightNewMessage, setRightNewMessage] = useState("");

  const [leftSelectedMedia, setLeftSelectedMedia] = useState([]);
  const [rightSelectedMedia, setRightSelectedMedia] = useState([]);

  const [activeMode, setActiveMode] = useState("create"); // “create” | “configure” | “preview”
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  // Config
  const [config, setConfig] = useState({
    nombre: mode === "create" ? "" : personality?.nombre || "",
    empresa: personality?.empresa || "",
    sitioWeb: personality?.sitio_web || "",
    posicion: personality?.posicion || "",
    instrucciones: personality?.instrucciones || "",
    saludo: personality?.saludo || "",
    category: personality?.category || "Creala",
  });

  const leftChatEndRef = useRef(null);
  const rightChatEndRef = useRef(null);

  const [conversationId, setConversationId] = useState(null);
  const [showCreatedPopover, setShowCreatedPopover] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setLeftMessages([
      {
        sender: "system",
        content: "Aquí puedes añadir instrucciones complementarias desde cero.",
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  }, []);

  const scrollToBottom = (ref) => {
    ref?.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => scrollToBottom(leftChatEndRef), [leftMessages]);
  useEffect(() => scrollToBottom(rightChatEndRef), [rightMessages]);

  const handleMediaUpload = (e, side) => {
    const files = Array.from(e.target.files);
    const readPromises = files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            let base64 = reader.result;
            const commaIndex = base64.indexOf(",");
            if (commaIndex !== -1) {
              base64 = base64.substring(commaIndex + 1);
            }
            const type = file.type.startsWith("image/")
              ? "image"
              : file.type.startsWith("audio/")
              ? "audio"
              : null;
            if (!type) {
              resolve(null);
            } else {
              resolve({ type, data: base64 });
            }
          };
          reader.readAsDataURL(file);
        })
    );
    Promise.all(readPromises).then((media) => {
      media = media.filter((m) => m !== null);
      if (side === "left") {
        setLeftSelectedMedia((prev) => [...prev, ...media]);
      } else {
        setRightSelectedMedia((prev) => [...prev, ...media]);
      }
    });
  };
  const removeMedia = (index, side) => {
    if (side === "left") {
      setLeftSelectedMedia((prev) => prev.filter((_, i) => i !== index));
    } else {
      setRightSelectedMedia((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleVoiceTranscription = (side) => {
    alert("Transcripción local no implementada. Use la adjunción de audio.");
  };

  const handleLeftSendMessage = async (e) => {
    e.preventDefault();
    if (!leftNewMessage.trim() && leftSelectedMedia.length === 0) return;
    const userMessage = {
      sender: "user",
      content: leftNewMessage,
      media: leftSelectedMedia,
      timestamp: new Date().toLocaleTimeString(),
    };
    setLeftMessages([...leftMessages, userMessage]);
    setLeftNewMessage("");
    const mediaToSend = leftSelectedMedia;
    setLeftSelectedMedia([]);
    if (!personality || !personality.id) {
      setLeftMessages((prev) => [
        ...prev,
        {
          sender: "system",
          content:
            "Primero crea o selecciona una personalidad para agregar instrucciones.",
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      return;
    }
    try {
      const payload = {
        personalityId: personality.id,
        instruction: userMessage.content,
      };
      if (mediaToSend.length > 0) {
        payload.media = mediaToSend;
      }
      const tokenHeaders = getAuthHeaders();
      const res = await fetch(`${BACKEND_URL}/api/send_instruction`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...tokenHeaders,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setLeftMessages((prev) => [
          ...prev,
          {
            sender: "system",
            content: "Instrucción agregada con éxito.",
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      } else {
        setLeftMessages((prev) => [
          ...prev,
          {
            sender: "system",
            content:
              data.message || "Hubo un problema al agregar la instrucción.",
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      }
    } catch (error) {
      console.error("Error al enviar instrucción:", error);
      setLeftMessages((prev) => [
        ...prev,
        {
          sender: "system",
          content: "Error de conexión con el servidor.",
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    }
  };

  const handleRightSendMessage = async (e) => {
    e.preventDefault();
    if (!rightNewMessage.trim() && rightSelectedMedia.length === 0) return;
    const userMessage = {
      sender: "user",
      content: rightNewMessage,
      media: rightSelectedMedia,
      timestamp: new Date().toLocaleTimeString(),
    };
    setRightMessages([...rightMessages, userMessage]);
    setRightNewMessage("");
    const mediaToSend = rightSelectedMedia;
    setRightSelectedMedia([]);
    if (!personality || !personality.id) {
      setRightMessages((prev) => [
        ...prev,
        {
          sender: "system",
          content: "No hay una personalidad creada. Por favor crea una primero.",
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
      return;
    }
    try {
      const payload = {
        personalityId: personality.id,
        message: userMessage.content,
      };
      if (conversationId) {
        payload.conversationId = conversationId;
      }
      if (mediaToSend.length > 0) {
        payload.media = mediaToSend;
      }
      const tokenHeaders = getAuthHeaders();
      const res = await fetch(`${BACKEND_URL}/api/test_personality_context`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...tokenHeaders,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setRightMessages((prev) => [
          ...prev,
          {
            sender: "system",
            content: data.message,
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
        if (data.conversationId && !conversationId) {
          setConversationId(data.conversationId);
        }
      } else {
        setRightMessages((prev) => [
          ...prev,
          {
            sender: "system",
            content:
              data.message || "Hubo un problema al obtener la respuesta.",
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      }
    } catch (error) {
      console.error("Error al obtener respuesta del bot:", error);
      setRightMessages((prev) => [
        ...prev,
        {
          sender: "system",
          content: "Error de conexión con el servidor.",
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    }
  };

  const handleHeaderAction = () => {
    onSave(config);
  };

  const handleHideConfig = () => {
    setActiveMode("create");
    setShowCreatedPopover(true);
  };

  const handleBackClick = () => {
    onBack();
  };

  const MobileNavigation = () => (
    <div className="w-full bg-white border-b border-gray-200 p-3">
      <div className="flex justify-center space-x-2">
        <button
          onClick={() => setActiveMode("create")}
          className={`px-4 py-2 rounded-full text-sm ${
            activeMode === "create"
              ? "bg-gray-800 text-white"
              : "bg-white text-gray-800 border border-gray-200"
          }`}
        >
          Crear
        </button>
        <button
          onClick={() => setActiveMode("configure")}
          className={`px-4 py-2 rounded-full text-sm ${
            activeMode === "configure"
              ? "bg-gray-800 text-white"
              : "bg-white text-gray-800 border border-gray-200"
          }`}
        >
          Configurar
        </button>
        <button
          onClick={() => setActiveMode("preview")}
          className={`px-4 py-2 rounded-full text-sm ${
            activeMode === "preview"
              ? "bg-gray-800 text-white"
              : "bg-white text-gray-800 border border-gray-200"
          }`}
        >
          Previsualizar
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col w-full relative bg-white min-h-screen">
      <header className="h-[60px] w-full bg-white border-b border-gray-200 flex items-center justify-between px-6 sm:px-8 lg:px-10 shadow-sm">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleBackClick}
            className="flex items-center justify-center p-2 bg-white text-gray-800 border border-gray-200 rounded-full hover:bg-gray-50 transition-all duration-300 shadow-sm"
          >
            <FaArrowLeft className="text-lg" />
          </button>
          <span className="px-6 py-2 bg-white text-gray-800 border border-gray-200 rounded-full hover:bg-gray-50 transition-all duration-300 shadow-sm">
            {personality ? personality.nombre || personality.category : config.category}
          </span>
        </div>
        <button
          onClick={() => {
            onSave(config);
            handleHideConfig();
          }}
          className="px-6 py-2 bg-white text-gray-800 border border-gray-200 rounded-full hover:bg-gray-50 transition-all duration-300 shadow-sm"
        >
          {mode === "create" ? "Crear" : "Guardar"}
        </button>
      </header>
      {isMobile && <MobileNavigation />}
      <div className={`flex ${isMobile ? "flex-col" : "flex-row"} w-full flex-1`}>
        <div
          className={`${
            isMobile ? (activeMode === "preview" ? "hidden" : "w-full") : "w-1/2"
          } h-[calc(100vh-60px)] bg-white flex flex-col ${
            !isMobile && "border-r"
          } border-gray-200`}
        >
          {!isMobile && (
            <div className="p-6 bg-white flex flex-col items-center space-y-4">
              <div className="flex space-x-4">
                <button
                  onClick={() => setActiveMode("create")}
                  className={`px-4 py-2 rounded-full transition-all duration-300 shadow-sm text-sm sm:text-base ${
                    activeMode === "create"
                      ? "bg-gray-800 text-white"
                      : "bg-white text-gray-800 border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  Crear
                </button>
                <button
                  onClick={() => setActiveMode("configure")}
                  className={`px-4 py-2 rounded-full transition-all duration-300 shadow-sm text-sm sm:text-base ${
                    activeMode === "configure"
                      ? "bg-gray-800 text-white"
                      : "bg-white text-gray-800 border border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  Configurar
                </button>
              </div>
            </div>
          )}
          {(activeMode === "create" || (!isMobile && activeMode !== "configure")) && (
            <>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {leftMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex flex-col ${
                      msg.sender === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] p-4 rounded-2xl ${
                        msg.sender === "user"
                          ? "bg-gray-100 text-gray-800"
                          : "bg-white border border-gray-200 text-gray-800"
                      }`}
                    >
                      <MessageContent message={msg} />
                    </div>
                    <span className="text-xs text-gray-400 mt-2">{msg.timestamp}</span>
                  </div>
                ))}
                <div ref={leftChatEndRef} />
              </div>
              <ChatInputSection
                message={leftNewMessage}
                setMessage={setLeftNewMessage}
                handleSubmit={handleLeftSendMessage}
                side="left"
                leftSelectedMedia={leftSelectedMedia}
                rightSelectedMedia={rightSelectedMedia}
                handleMediaUpload={handleMediaUpload}
                handleVoiceTranscription={handleVoiceTranscription}
                removeMedia={removeMedia}
              />
            </>
          )}
          {activeMode === "configure" && (
            <ConfigurationPanel
              mode={mode}
              personality={personality}
              onSave={(updatedConfig) => {
                onSave(updatedConfig);
                handleHideConfig();
              }}
              config={config}
              setConfig={setConfig}
            />
          )}
        </div>
        <div
          className={`${
            isMobile ? (activeMode === "preview" ? "w-full" : "hidden") : "w-1/2"
          } h-[calc(100vh-60px)] bg-white flex flex-col`}
        >
          <div className="p-6 bg-white">
            <h2 className="text-3xl font-bold text-gray-800">Previsualizar</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {rightMessages.map((msg, index) => (
              <div
                key={index}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-2xl ${
                    msg.sender === "user"
                      ? "bg-gray-100 text-gray-800"
                      : "bg-white border border-gray-200 text-gray-800"
                  }`}
                >
                  <MessageContent message={msg} />
                </div>
                <span className="text-xs text-gray-400 mt-2">{msg.timestamp}</span>
              </div>
            ))}
            <div ref={rightChatEndRef} />
          </div>
          <ChatInputSection
            message={rightNewMessage}
            setMessage={setRightNewMessage}
            handleSubmit={handleRightSendMessage}
            side="right"
            leftSelectedMedia={leftSelectedMedia}
            rightSelectedMedia={rightSelectedMedia}
            handleMediaUpload={handleMediaUpload}
            handleVoiceTranscription={handleVoiceTranscription}
            removeMedia={removeMedia}
          />
        </div>
      </div>
      {showCreatedPopover && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm z-50">
          <div className="bg-white rounded-xl p-8 relative max-w-md w-full border border-gray-300 shadow-2xl">
            <button
              onClick={() => setShowCreatedPopover(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition-colors duration-200"
            >
              <FaTimes className="text-xl" />
            </button>
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-6 text-gray-800">
                ¡Personalidad guardada!
              </h2>
              <p className="text-gray-600 mb-6">
                Personalidad creada con éxito, ¡ahora puedes seguir entrenando en el chat!
              </p>
              <button
                onClick={() => setShowCreatedPopover(false)}
                className="bg-purple-600 text-white px-6 py-2 rounded-xl hover:bg-purple-700 transition-all duration-300 shadow-lg"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   PersonalityDashboard (Panel principal + Lista + Sidebar de detalle)
───────────────────────────────────────────────────────────────────────────── */
const PersonalityDashboard = ({
  personalities,
  setPersonalities,
  onCreateNew,
  selectedPersonalityDetails,
  setSelectedPersonalityDetails,
  isSidebarOpen,
  setIsSidebarOpen,
  onTrainPersonality,
}) => {
  const [selectedPersonalities, setSelectedPersonalities] = useState([]);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const totalPersonalities = personalities.length;
  const countByType = CATEGORY_COLORS.map((t) => {
    const count = personalities.filter((p) => p.category === t.type).length;
    const percentage = totalPersonalities > 0 ? (count / totalPersonalities) * 100 : 0;
    return { ...t, count, percentage };
  });
  function togglePersonalitySelection(personality) {
    if (!isDeleteMode) {
      setSelectedPersonalityDetails(personality);
      setIsSidebarOpen(true);
      return;
    }
    setSelectedPersonalities((prev) =>
      prev.includes(personality.id)
        ? prev.filter((pId) => pId !== personality.id)
        : [...prev, personality.id]
    );
  }
  function toggleDeleteMode() {
    setIsDeleteMode(!isDeleteMode);
    if (isDeleteMode) {
      setSelectedPersonalities([]);
    }
  }
  async function deleteSelectedPersonalities() {
    if (selectedPersonalities.length === 0) return;
    try {
      const tokenHeaders = getAuthHeaders();
      const res = await fetch(`${BACKEND_URL}/api/delete_personalities`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...tokenHeaders,
        },
        body: JSON.stringify({ ids: selectedPersonalities }),
      });
      const data = await res.json();
      if (data.success) {
        setPersonalities((prev) =>
          prev.filter((p) => !selectedPersonalities.includes(p.id))
        );
        setSelectedPersonalities([]);
        setSelectedPersonalityDetails(null);
        setIsSidebarOpen(false);
        setIsDeleteMode(false);
      } else {
        alert("Hubo un problema al eliminar las personalidades.");
      }
    } catch (error) {
      console.error("Error al eliminar personalidades:", error);
      alert("Error de conexión con el servidor.");
    }
  }
  return (
    <div className="flex flex-col lg:flex-row h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-[60px] w-full bg-white border-b border-gray-200 flex items-center justify-between px-6 sm:px-8 lg:px-10 shadow-sm">
          <div className="flex items-center">
            <button
              onClick={() => (window.location.href = "/dashboard")}
              className="flex items-center justify-center p-2 bg-white text-gray-800 border border-gray-200 rounded-full hover:bg-gray-50 transition-all duration-300 shadow-sm mr-4"
            >
              <FaArrowLeft className="text-lg" />
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Personalidades</h1>
          </div>
          <div />
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto">
          <div className="container mx-auto px-4 md:px-8 py-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
              {countByType.map((metric) => (
                <div
                  key={metric.type}
                  className={`${metric.color} rounded-2xl p-6 flex flex-col justify-center text-white shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer`}
                  onClick={() => {
                    const filtered = personalities.filter(
                      (p) => p.category === metric.type
                    );
                    if (filtered.length === 1) {
                      onTrainPersonality(filtered[0]);
                    } else if (filtered.length > 1) {
                      onTrainPersonality(filtered[0]);
                    } else {
                      onCreateNew();
                    }
                  }}
                >
                  <div className="flex items-center mb-4">
                    <metric.icon className="text-3xl mr-3" />
                    <div>
                      <div className="text-xl font-bold">{metric.type}</div>
                    </div>
                  </div>
                  <div className="text-center font-extrabold text-lg mb-2">
                    {metric.count} creadas
                  </div>
                  <div className="w-full h-4 bg-white bg-opacity-30 rounded-full">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-300"
                      style={{ width: `${metric.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-xl border-0">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-800 bg-clip-text text-transparent">
                  Personalidades Creadas
                </h2>
                <div className="flex flex-col md:flex-row gap-4">
                  <button
                    onClick={toggleDeleteMode}
                    className={`px-6 py-3 rounded-xl transition-all duration-300 shadow-md hover:shadow-lg font-semibold text-center ${
                      isDeleteMode
                        ? "bg-gray-600 text-white hover:bg-gray-700"
                        : "bg-red-500 text-white hover:bg-red-600"
                    }`}
                  >
                    {isDeleteMode ? "Cancelar eliminación" : "Elimina"}
                  </button>
                  {selectedPersonalities.length > 0 && isDeleteMode && (
                    <button
                      onClick={deleteSelectedPersonalities}
                      className="bg-red-500 text-white px-6 py-3 rounded-xl hover:bg-red-600 transition-all duration-300 shadow-md hover:shadow-lg font-semibold"
                    >
                      Eliminar Seleccionados
                    </button>
                  )}
                  <button
                    className="bg-gradient-to-r from-purple-500 to-purple-700 text-white px-6 py-3 rounded-xl hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg font-semibold"
                    onClick={onCreateNew}
                  >
                    Crear nueva personalidad
                  </button>
                </div>
              </div>
              {personalities.length === 0 ? (
                <div className="text-gray-500">
                  No hay personalidades creadas aún. Presiona "Crear nueva personalidad" para
                  empezar.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {personalities.map((personality) => (
                    <div
                      key={personality.id}
                      onClick={() => togglePersonalitySelection(personality)}
                      className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-300 hover:shadow-lg ${
                        isDeleteMode && selectedPersonalities.includes(personality.id)
                          ? "border-red-500 bg-red-50"
                          : selectedPersonalityDetails?.id === personality.id
                          ? "border-purple-500 bg-purple-50 shadow-md"
                          : "border-gray-200 hover:border-purple-300"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-xl mb-1">
                            {personality.nombre || personality.category}
                          </h3>
                          <p className="text-gray-600 text-sm">
                            {personality.date || ""}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full transition-all duration-300"
                            style={{ width: `${(personality.rating / 5) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-gray-700 mt-2 block">
                          {personality.rating}/5
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-between items-center mt-8">
                <button className="flex items-center px-6 py-3 text-gray-700 bg-white rounded-xl hover:bg-gray-50 border-2 border-gray-200 transition-all duration-300 font-semibold shadow-sm hover:shadow-md">
                  <FiChevronLeft className="mr-2" /> Previous
                </button>
                <button className="flex items-center px-6 py-3 text-gray-700 bg-white rounded-xl hover:bg-gray-50 border-2 border-gray-200 transition-all duration-300 font-semibold shadow-sm hover:shadow-md">
                  Next <FiChevronRight className="ml-2" />
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
      {isSidebarOpen && selectedPersonalityDetails && (
        <div className="w-full lg:w-96 bg-white p-6 lg:p-8 overflow-y-auto shadow-xl fixed lg:static top-0 left-0 h-full z-50">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-purple-800">
              Detalles de Personalidad
            </h2>
            <button
              className="text-gray-500 hover:text-gray-700 transition-colors duration-300"
              onClick={() => setIsSidebarOpen(false)}
            >
              <FiX className="text-2xl" />
            </button>
          </div>
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              {selectedPersonalityDetails.nombre || selectedPersonalityDetails.category}
            </h3>
            <div className="bg-purple-50 p-6 rounded-xl shadow-sm text-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FiEdit2 className="text-purple-500 text-xl mr-3" />
                  <span className="text-gray-700 font-medium">Nombre</span>
                </div>
                <span className="font-bold text-base">
                  {selectedPersonalityDetails.nombre || "-"}
                </span>
              </div>
            </div>
            <div className="bg-purple-100 p-6 rounded-xl shadow-sm text-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FiBriefcase className="text-purple-500 text-xl mr-3" />
                  <span className="text-gray-700 font-medium">Empresa</span>
                </div>
                <span className="font-bold text-base">
                  {selectedPersonalityDetails.empresa || "-"}
                </span>
              </div>
            </div>
            <div className="bg-green-50 p-6 rounded-xl shadow-sm text-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FiGlobe className="text-green-500 text-xl mr-3" />
                  <span className="text-gray-700 font-medium">Sitio Web</span>
                </div>
                <span className="font-bold text-base">
                  {selectedPersonalityDetails.sitio_web || "-"}
                </span>
              </div>
            </div>
            <div className="bg-green-100 p-6 rounded-xl shadow-sm text-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FiAward className="text-green-500 text-xl mr-3" />
                  <span className="text-gray-700 font-medium">Posición</span>
                </div>
                <span className="font-bold text-base">
                  {selectedPersonalityDetails.posicion || "-"}
                </span>
              </div>
            </div>
            <div className="bg-yellow-50 p-6 rounded-xl shadow-sm text-sm">
              <div className="flex items-center">
                <FiMessageSquare className="text-yellow-500 text-xl mr-3" />
                <span className="text-gray-700 font-medium">Instrucciones</span>
              </div>
              <p className="mt-2 text-gray-800 whitespace-pre-wrap">
                {selectedPersonalityDetails.instrucciones || "-"}
              </p>
            </div>
            <div className="bg-yellow-100 p-6 rounded-xl shadow-sm text-sm">
              <div className="flex items-center">
                <FiBell className="text-yellow-500 text-xl mr-3" />
                <span className="text-gray-700 font-medium">Saludo</span>
              </div>
              <p className="mt-2 text-gray-800 whitespace-pre-wrap">
                {selectedPersonalityDetails.saludo || "-"}
              </p>
            </div>
            <div className="bg-red-50 p-6 rounded-xl shadow-sm text-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <FiUser className="text-red-500 text-xl mr-3" />
                  <span className="text-gray-700 font-medium">Categoría</span>
                </div>
                <span className="font-bold text-base">
                  {selectedPersonalityDetails.category || "-"}
                </span>
              </div>
            </div>
            {selectedPersonalityDetails.rating ? (
              <div className="bg-indigo-50 p-6 rounded-xl shadow-sm text-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FiCheckSquare className="text-indigo-500 text-xl mr-3" />
                    <span className="text-gray-700 font-medium">Rating</span>
                  </div>
                  <span className="font-bold text-base">
                    {selectedPersonalityDetails.rating}/5
                  </span>
                </div>
              </div>
            ) : null}
          </div>
          <button
            onClick={() => onTrainPersonality(selectedPersonalityDetails)}
            className="w-full py-4 mt-6 bg-gradient-to-r from-purple-500 to-purple-700 text-white rounded-xl font-bold hover:from-purple-600 hover:to-purple-800 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            Editar o Entrenar
          </button>
        </div>
      )}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────────────────
   Componente Principal (App)
───────────────────────────────────────────────────────────────────────────── */
const App = () => {
  const [showMainPanel, setShowMainPanel] = useState(true);
  const [showPersonalitySelection, setShowPersonalitySelection] = useState(false);
  const [showChatInterface, setShowChatInterface] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedPersonality, setSelectedPersonality] = useState(null);
  const [personalities, setPersonalities] = useState([]);
  const [selectedPersonalityDetails, setSelectedPersonalityDetails] =
    useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mode, setMode] = useState("create");

  useEffect(() => {
    const fetchPersonalities = async () => {
      try {
        const tokenHeaders = getAuthHeaders();
        const res = await fetch(`${BACKEND_URL}/api/personalidades`, {
          headers: { ...tokenHeaders },
        });
        const data = await res.json();
        if (data.personalidades) {
          const enriched = data.personalidades.map((p) => ({
            ...p,
            category: dbToFrontendCategory(p.category),
            percentage: 50,
            date: new Date().toISOString().slice(0, 10),
            rating: 4.0,
          }));
          setPersonalities(enriched);
        }
      } catch (err) {
        console.error("Error fetching personalities:", err);
      }
    };
    fetchPersonalities();
  }, []);

  const handleCreateNew = () => {
    setSelectedId(null);
    setShowMainPanel(false);
    setShowPersonalitySelection(true);
    setMode("create");
  };

  const handleStart = (selected) => {
    if (typeof selected === "string") {
      const tempPersonality = { category: selected };
      setSelectedPersonality(tempPersonality);
      setShowPersonalitySelection(false);
      setShowChatInterface(true);
      setMode("create");
      setSelectedId(null);
    } else {
      setSelectedPersonality(selected);
      setShowPersonalitySelection(false);
      setShowChatInterface(true);
      setMode("train");
      setSelectedId(selected.id);
    }
  };

  const handleBackFromChat = () => {
    setShowChatInterface(false);
    setShowMainPanel(true);
  };

  const handleSaveNewPersonality = async (config) => {
    const tokenHeaders = getAuthHeaders();
    if (mode === "train" && selectedPersonality?.id) {
      try {
        const payload = {
          personalidad: {
            id: selectedPersonality.id,
            nombre: config.nombre,
            empresa: config.empresa,
            sitioWeb: config.sitioWeb,
            posicion: config.posicion,
            instrucciones: config.instrucciones,
            saludo: config.saludo,
            category: frontendToDbCategory(config.category),
          },
        };
        const response = await fetch(`${BACKEND_URL}/api/edit_personality`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...tokenHeaders,
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (data.success) {
          const updated = data.personality;
          const updatedFront = {
            ...updated,
            category: dbToFrontendCategory(updated.category),
            percentage: 50,
            date: new Date().toISOString().slice(0, 10),
            rating: 4.0,
          };
          setPersonalities((prev) => {
            const idx = prev.findIndex((pp) => pp.id === updatedFront.id);
            if (idx !== -1) {
              const newArr = [...prev];
              newArr[idx] = updatedFront;
              return newArr;
            }
            return [...prev, updatedFront];
          });
          setSelectedPersonality(updatedFront);
        } else {
          alert(data.message || "Error al editar la personalidad.");
        }
      } catch (error) {
        console.error("Error edit_personality:", error);
        alert("Error de conexión con el servidor (editar).");
      }
    } else {
      try {
        const payload = {
          personalidad: {
            nombre: config.nombre,
            empresa: config.empresa,
            sitioWeb: config.sitioWeb,
            posicion: config.posicion,
            instrucciones: config.instrucciones,
            saludo: config.saludo,
            category: frontendToDbCategory(config.category),
          },
        };
        const response = await fetch(`${BACKEND_URL}/api/create_personality`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...tokenHeaders,
          },
          body: JSON.stringify(payload),
        });
        const data = await response.json();
        if (data.success) {
          const newP = data.personality;
          const updatedFront = {
            ...newP,
            category: dbToFrontendCategory(newP.category),
            percentage: 50,
            date: new Date().toISOString().slice(0, 10),
            rating: 4.0,
          };
          setPersonalities((prev) => [...prev, updatedFront]);
          setSelectedPersonality(updatedFront);
          setMode("train");
        } else {
          alert(data.message || "Error al crear personalidad.");
        }
      } catch (error) {
        console.error("Error create_personality:", error);
        alert("Error de conexión con el servidor (crear).");
      }
    }
  };

  const onTrainPersonality = (personality) => {
    setSelectedPersonality(personality);
    setShowMainPanel(false);
    setIsSidebarOpen(false);
    setShowChatInterface(true);
    setMode("train");
    setSelectedId(personality.id);
  };

  return (
    <div className="w-full h-full">
      {showMainPanel && (
        <PersonalityDashboard
          personalities={personalities}
          setPersonalities={setPersonalities}
          onCreateNew={handleCreateNew}
          selectedPersonalityDetails={selectedPersonalityDetails}
          setSelectedPersonalityDetails={setSelectedPersonalityDetails}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          onTrainPersonality={onTrainPersonality}
        />
      )}
      {showPersonalitySelection && (
        <ContenderCarousel
          onStart={handleStart}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          personalities={personalities}
        />
      )}
      {showChatInterface && (
        <ChatInterface
          onBack={handleBackFromChat}
          personality={selectedPersonality}
          onSave={(cfg) => {
            handleSaveNewPersonality(cfg);
          }}
          mode={mode}
        />
      )}
    </div>
  );
};

export default App;
