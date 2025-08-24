// TeamPage.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  FiMessageCircle,
  FiCalendar,
  FiX,
  FiPaperclip,
  FiSend,
  FiTrendingUp,
  FiMail,
  FiPhone,
  FiMapPin,
  FiUsers,
  FiActivity,
  FiClock,
  FiUserCheck,
} from "react-icons/fi";
import { FaWhatsapp, FaRobot, FaUserPlus } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { createPortal } from "react-dom";

const UserStatusIndicator = ({ isActive }) => (
  <span
    className={`h-3 w-3 rounded-full ml-2 ${
      isActive ? "bg-green-400" : "bg-gray-400"
    }`}
    title={isActive ? "Activo" : "Inactivo"}
  ></span>
);

const FavoriteTraining = ({ type }) => {
  const trainingColors = {
    Familiar: "#E57373",
    Amigable: "#64B5F6",
    Profesional: "#81C784",
    Casual: "#FFD54F",
    Formal: "#BA68C8",
  };

  return (
    <div className="flex items-center space-x-2 mt-2">
      <div
        className="w-4 h-4 rounded-full"
        style={{ backgroundColor: trainingColors[type] || "#000" }}
      ></div>
      <span className="text-sm text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
        {type}
      </span>
    </div>
  );
};

const styles = `
@keyframes fadeInSlideUp {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-in-slide-up {
  animation: fadeInSlideUp 0.5s ease forwards;
}

.transition-order {
  transition: all 0.5s ease;
}

.general-summary-vertical {
  display: flex;
  flex-direction: column;
  gap: 1.5rem; 
}

.responsive-panel-overlay {
  position: fixed;
  top: 0;
  right: 0;
  width: 100%;
  max-width: 350px;
  height: 100vh;
  background: white;
  z-index: 50;
  overflow-y: auto;
  border-left: 2px solid #cccccc;
  box-shadow: none;
  transform: translateX(100%);
  transition: transform 0.3s ease-in-out;
}

.responsive-panel-overlay.open {
  transform: translateX(0);
}

.responsive-panel-overlay::-webkit-scrollbar {
  width: 8px;
}

.responsive-panel-overlay::-webkit-scrollbar-thumb {
  background: #cccccc;
  border-radius: 4px;
}

.responsive-panel-overlay::-webkit-scrollbar-thumb:hover {
  background: #aaaaaa;
}

.select-custom {
  appearance: none;
  background-position: right 1rem center;
  cursor: pointer;
}

.select-custom option {
  padding: 0.5rem 1rem; 
  font-family: Arial, sans-serif;
  font-size: 1rem;
  background: #fff;
  color: #333;
}

.select-custom option:hover {
  background: #f3e8ff;
}

@media (max-width: 768px) {
  .responsive-panel-overlay {
    max-width: 100%;
  }
}
`;

const Style = () => <style>{styles}</style>;

const ChatPanel = ({ member, onClose }) => {
  const [chatHistory, setChatHistory] = useState([
    {
      sender: "user",
      message: member.messages.lastMessage || "Hola, ¿en qué puedo ayudarte?",
      timestamp: "2024-12-08 10:30 AM",
    },
    {
      sender: "bot",
      message: "¡Hola! Estoy aquí para ayudarte con cualquier consulta.",
      timestamp: "2024-12-08 10:31 AM",
    },
  ]);

  const [newMessage, setNewMessage] = useState("");

  const handleSendMessage = () => {
    if (newMessage.trim() === "") return;

    const timestamp = new Date().toLocaleString();

    setChatHistory((prev) => [
      ...prev,
      { sender: "user", message: newMessage, timestamp },
      { sender: "bot", message: "Gracias por tu mensaje. Te responderé pronto.", timestamp },
    ]);

    setNewMessage("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center items-center">
      <div
        className="absolute inset-0 bg-black opacity-50"
        onClick={onClose}
      ></div>

      <div className="relative w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl border-2 border-[#cccccc] transform transition-transform duration-300 ease-in-out">
        <div className="flex items-center justify-between p-4 bg-purple-600 text-white rounded-t-2xl border-b-2 border-[#cccccc]">
          <div className="flex items-center space-x-2">
            <img
              src={member.image}
              alt={member.name}
              className="w-10 h-10 rounded-full border-2 border-white object-cover"
            />
            <div>
              <h2 className="text-lg font-bold" style={{ fontFamily: "Arial, sans-serif" }}>
                {member.name}
              </h2>
              <span className="text-sm" style={{ fontFamily: "Arial, sans-serif" }}>
                {member.role}
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <UserStatusIndicator isActive={member.isActive} />
            <button onClick={onClose} className="text-white hover:text-gray-200">
              <FiX size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 p-4 overflow-y-auto bg-gray-100 dark:bg-gray-900">
          {chatHistory.map((chat, index) => (
            <div
              key={index}
              className={`flex ${chat.sender === "user" ? "justify-end" : "justify-start"} mb-4`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  chat.sender === "user"
                    ? "bg-purple-500 text-white"
                    : "bg-gray-300 text-gray-800 dark:bg-gray-700 dark:text-gray-100"
                }`}
              >
                <p className="text-sm">{chat.message}</p>
                <span className="text-xs text-right block mt-1 opacity-70">
                  {chat.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-300 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              placeholder="Escribe un mensaje..."
              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:border-purple-500 dark:bg-gray-700 dark:text-white"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button
              onClick={handleSendMessage}
              className="text-purple-600 hover:text-purple-800"
              title="Enviar"
            >
              <FiSend size={24} />
            </button>
            <button
              className="text-purple-600 hover:text-purple-800"
              title="Adjuntar Archivos"
            >
              <FiPaperclip size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

const Card = ({ title, value, icon, trend, description }) => (
  <div className="flex items-center bg-gray-50 p-4 rounded-lg border-2 border-[#cccccc] transition-shadow duration-300 group relative">
    <div className="p-3 rounded-full bg-gray-100">{icon}</div>
    <div className="ml-4 flex-1">
      <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      <p className="text-2xl font-bold text-purple-600">{value}</p>
      <p className="text-sm text-green-600 flex items-center mt-1">
        <FiTrendingUp className="mr-1" />
        {trend}
      </p>
      <span className="text-xs text-gray-500">{description}</span>
    </div>
  </div>
);

const GeneralSummary = ({ teamMembers }) => {
  const totalUsers = teamMembers.length;
  const totalMessages = teamMembers.reduce((acc, member) => acc + member.messages.total, 0);

  const averageResponseTime =
    totalUsers > 0
      ? (
          teamMembers.reduce(
            (acc, member) => acc + parseFloat(member.messages.averageResponseTime),
            0
          ) / totalUsers
        ).toFixed(1)
      : 0;

  const totalAutomatedResponses = teamMembers.reduce(
    (acc, member) => acc + (member.automatedResponses || 0),
    0
  );
  const percentageAutomatedResponses =
    totalMessages > 0
      ? ((totalAutomatedResponses / totalMessages) * 100).toFixed(2)
      : 0;

  const clientsActiveThisMonth = teamMembers.reduce(
    (acc, member) => acc + (member.activeClientsThisMonth || 0),
    0
  );

  const highlightedData = {
    whatsappMessages: 2456,
    leadsGenerated: 1234,
  };

  return (
    <div className="w-full p-4 space-y-6 general-summary-vertical">
      <h2
        className="text-2xl font-bold text-center text-gray-800"
        style={{ fontFamily: "Arial, sans-serif" }}
      >
        Resumen General
      </h2>

      <div className="flex flex-col gap-6">
        <Card
          title="Mensajes de WhatsApp"
          value={totalMessages}
          icon={<FaWhatsapp className="text-green-500" size={24} />}
          trend="+15%"
          description="Incremento del 15%"
        />

        <Card
          title="Leads Conseguidos"
          value={highlightedData.leadsGenerated}
          icon={<FaUserPlus className="text-blue-500" size={24} />}
          trend="+23%"
          description="Incremento del 23%"
        />

        <Card
          title="Mensajes Bot"
          value={highlightedData.whatsappMessages}
          icon={<FaRobot className="text-red-500" size={24} />}
          trend="+18%"
          description="Incremento del 18%"
        />

        <Card
          title="% Respuestas Automáticas"
          value={`${percentageAutomatedResponses}%`}
          icon={<FiTrendingUp className="text-indigo-500" size={24} />}
          trend="+5%"
          description="Incremento del 5%"
        />

        <Card
          title="Tiempo Promedio de Respuesta"
          value={`${averageResponseTime} min`}
          icon={<FiClock className="text-yellow-500" size={24} />}
          trend="+0.5 min"
          description="Aumento promedio"
        />

        <Card
          title="Clientes Activos Este Mes"
          value={clientsActiveThisMonth}
          icon={<FiUserCheck className="text-teal-500" size={24} />}
          trend="+12%"
          description="Incremento del 12%"
        />
      </div>
    </div>
  );
};

const SidePanel = ({ selectedMember, onClose, teamMembers, setChatPanelMember }) => {
  const highlightedData = {
    whatsappMessages: 2456,
    leadsGenerated: 1234,
  };

  return (
    <div className={`responsive-panel-overlay ${selectedMember ? 'open' : ''}`}>
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-purple-600 text-white sticky top-0 z-10">
        <h2 className="text-lg font-bold truncate" style={{ fontFamily: "Arial, sans-serif" }}>
          {selectedMember ? selectedMember.name : 'Resumen General'}
        </h2>
        <button
          onClick={onClose}
          className="text-white hover:text-gray-200 focus:outline-none"
          aria-label="Cerrar panel"
        >
          <FiX size={24} />
        </button>
      </div>

      <div className="p-6">
        {selectedMember ? (
          <>
            <div className="w-full flex items-center justify-start mb-6">
              <img
                src={selectedMember.image}
                alt={selectedMember.name}
                className="w-16 h-16 rounded-full border-4 border-purple-700 object-cover"
              />
              <div className="flex flex-col ml-4">
                <h2
                  className="text-2xl font-bold text-gray-800 flex items-center truncate"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  {selectedMember.name}
                  <UserStatusIndicator isActive={selectedMember.isActive} />
                </h2>
                <span
                  className="text-gray-600 text-lg truncate"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  {selectedMember.role}
                </span>
              </div>
            </div>

            <div className="w-full space-y-4 mb-6">
              <div className="flex items-center space-x-3">
                <FiMail className="text-gray-600" size={20} />
                <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                  {selectedMember.email || "No disponible"}
                </span>
              </div>

              <div className="flex items-center space-x-3">
                <FiPhone className="text-green-500" size={20} />
                <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                  {selectedMember.phone || "No disponible"}
                </span>
              </div>

              {selectedMember.address && (
                <div className="flex items-center space-x-3">
                  <FiMapPin className="text-gray-600" size={20} />
                  <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                    {selectedMember.address}
                  </span>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <FaWhatsapp className="text-green-500" size={20} />
                <button
                  onClick={() => setChatPanelMember(selectedMember)}
                  className="text-white bg-purple-600 hover:bg-purple-700 transition-transform transform hover:scale-105 px-4 py-2 rounded-md"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  Ver Conversación
                </button>
              </div>
            </div>

            <div className="w-full space-y-6">
              <div className="w-full">
                <h3
                  className="text-lg font-semibold text-gray-700 mb-2 flex items-center"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  <FiUsers className="text-purple-600 mr-2" />
                  Información del Proyecto
                </h3>
                <hr className="border-gray-300 mb-4" />
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <FiActivity className="text-gray-600" size={20} />
                    <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                      Proyectos Totales: {selectedMember.projects.total}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiTrendingUp className="text-green-500" size={20} />
                    <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                      Proyectos Completados: {selectedMember.projects.completed}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiTrendingUp className="text-yellow-500" size={20} />
                    <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                      Proyectos en Progreso: {selectedMember.projects.inProgress}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiTrendingUp className="text-red-500" size={20} />
                    <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                      Proyectos Pendientes: {selectedMember.projects.waiting}
                    </span>
                  </div>
                </div>
              </div>

              <div className="w-full">
                <h3
                  className="text-lg font-semibold text-gray-700 mb-2 flex items-center"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  <FiMessageCircle className="text-purple-600 mr-2" />
                  Interacciones
                </h3>
                <hr className="border-gray-300 mb-4" />
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <FiUsers className="text-blue-500" size={20} />
                    <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                      Total de Interacciones: {selectedMember.interactions}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaWhatsapp className="text-green-500" size={20} />
                    <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                      Mensajes de WhatsApp: {selectedMember.messages.total}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FaRobot className="text-red-500" size={20} />
                    <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                      Mensajes Bot: {selectedMember.automatedResponses}
                    </span>
                  </div>
                </div>
              </div>

              <div className="w-full">
                <h3
                  className="text-lg font-semibold text-gray-700 mb-2 flex items-center"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  <FiActivity className="text-purple-600 mr-2" />
                  Satisfacción
                </h3>
                <hr className="border-gray-300 mb-4" />
                <div className="flex items-center space-x-2">
                  <FiTrendingUp className="text-green-500" size={20} />
                  <span className="text-gray-700" style={{ fontFamily: "Arial, sans-serif" }}>
                    Nivel de Satisfacción: {selectedMember.satisfaction}%
                  </span>
                </div>
              </div>

              <div className="w-full">
                <h3
                  className="text-lg font-semibold text-gray-700 mb-2 flex items-center"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  <FiTrendingUp className="text-purple-600 mr-2" />
                  Tendencias Recientes
                </h3>
                <hr className="border-gray-300 mb-4" />
                <div className="space-y-2">
                  <p className="text-sm text-gray-600 flex items-center">
                    <FiTrendingUp className="text-green-500 mr-1" /> Interacciones han aumentado un {"+15%"} en la última semana.
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <FiTrendingUp className="text-green-500 mr-1" /> Satisfacción promedio ha subido un {"+5%"}.
                  </p>
                  <p className="text-sm text-gray-600 flex items-center">
                    <FiTrendingUp className="text-green-500 mr-1" /> Personalidad más aceptada: {selectedMember.personalities.topPersonality}.
                  </p>
                </div>
              </div>

              <div className="w-full">
                <h3
                  className="text-lg font-semibold text-gray-700 mb-2 flex items-center"
                  style={{ fontFamily: "Arial, sans-serif" }}
                >
                  <FiTrendingUp className="text-purple-600 mr-2" />
                  Datos Destacados
                </h3>
                <hr className="border-gray-300 mb-4" />
                <div className="grid grid-cols-1 gap-4">
                  <div className="flex items-center space-x-3 bg-purple-100 p-4 rounded-xl border-2 border-[#cccccc]">
                    <FaWhatsapp className="text-green-500" size={24} />
                    <div>
                      <p className="text-sm text-gray-600">Mensajes WhatsApp</p>
                      <p className="text-lg font-bold text-gray-800">{highlightedData.whatsappMessages}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 bg-purple-100 p-4 rounded-xl border-2 border-[#cccccc]">
                    <FaUserPlus className="text-blue-500" size={24} />
                    <div>
                      <p className="text-sm text-gray-600">Leads Generados</p>
                      <p className="text-lg font-bold text-gray-800">{highlightedData.leadsGenerated}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <GeneralSummary teamMembers={teamMembers} />
        )}
      </div>
    </div>
  );
};

const OrganizationTableView = ({
  teamMembers,
  handleSelectMember,
  currentPage,
  paginate,
  renderPageNumbers,
  totalPages,
}) => {
  const scrollContainerRef = useRef(null);
  
  let isDown = false;
  let startX;
  let scrollLeft;

  const mouseDown = (e) => {
    isDown = true;
    scrollContainerRef.current.classList.add('grabbing');
    startX = e.pageX - scrollContainerRef.current.offsetLeft;
    scrollLeft = scrollContainerRef.current.scrollLeft;
    document.addEventListener('mousemove', mouseMove);
    document.addEventListener('mouseup', mouseUp);
  };

  const mouseMove = (e) => {
    if(!isDown) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX) * 1; 
    scrollContainerRef.current.scrollLeft = scrollLeft - walk;
  };

  const mouseUp = () => {
    isDown = false;
    scrollContainerRef.current.classList.remove('grabbing');
    document.removeEventListener('mousemove', mouseMove);
    document.removeEventListener('mouseup', mouseUp);
  };

  return (
    <div
      ref={scrollContainerRef}
      className="overflow-x-auto md:overflow-x-hidden transition-all duration-500 cursor-grab w-full"
      style={{
        WebkitOverflowScrolling: 'touch',
        overscrollBehaviorX: 'contain',
      }}
      onMouseDown={mouseDown}
    >
      <table className="min-w-[800px] w-full bg-white rounded-lg border-2 border-[#cccccc] overflow-hidden whitespace-nowrap">
        <thead className="bg-purple-100">
          <tr>
            <th
              className="py-3 px-6 text-left text-xs font-bold text-purple-700 uppercase tracking-wider border-b-2 border-[#cccccc] bg-purple-50"
              style={{ fontFamily: "Arial, sans-serif" }}
            >
              Nombre
            </th>
            <th
              className="py-3 px-6 text-left text-xs font-bold text-purple-700 uppercase tracking-wider border-b-2 border-[#cccccc] bg-purple-50"
              style={{ fontFamily: "Arial, sans-serif" }}
            >
              Interacciones
            </th>
            <th
              className="py-3 px-6 text-left text-xs font-bold text-purple-700 uppercase tracking-wider border-b-2 border-[#cccccc] bg-purple-50"
              style={{ fontFamily: "Arial, sans-serif" }}
            >
              Satisfacción
            </th>
            <th
              className="py-3 px-6 text-left text-xs font-bold text-purple-700 uppercase tracking-wider border-b-2 border-[#cccccc] bg-purple-50"
              style={{ fontFamily: "Arial, sans-serif" }}
            >
              Última Actividad
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#cccccc]">
          {teamMembers.map((member) => (
            <tr
              key={member.id}
              className="hover:bg-purple-50 transition-colors duration-300 cursor-pointer group"
              onClick={() => handleSelectMember(member)}
            >
              <td className="py-4 px-6 flex items-center space-x-4">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-12 h-12 rounded-full border-4 border-purple-700 object-cover"
                />
                <div className="flex flex-col">
                  <span
                    className="text-lg font-bold text-gray-800 flex items-center truncate"
                    style={{ fontFamily: "Arial, sans-serif" }}
                  >
                    {member.name}
                    <UserStatusIndicator isActive={member.isActive} />
                  </span>
                </div>
              </td>
              <td
                className="py-4 px-6 text-xl text-gray-700 truncate"
                style={{ fontFamily: "Arial, sans-serif" }}
              >
                {member.interactions}
              </td>
              <td
                className="py-4 px-6 text-xl text-gray-700 truncate"
                style={{ fontFamily: "Arial, sans-serif" }}
              >
                {member.satisfaction}%
              </td>
              <td
                className="py-4 px-6 text-xl text-gray-700 truncate"
                style={{ fontFamily: "Arial, sans-serif" }}
              >
                {new Date(member.lastActivity).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-center items-center mt-8">
        <button
          onClick={() => currentPage > 1 && paginate(currentPage - 1)}
          className={`px-4 py-2 mx-1 rounded-md transition-colors duration-300 ${
            currentPage === 1
              ? "bg-gray-800 text-white cursor-not-allowed opacity-50"
              : "bg-gray-800 text-white hover:bg-gray-700"
          }`}
          disabled={currentPage === 1}
        >
          Anterior
        </button>

        <div className="hidden sm:flex items-center">
          {renderPageNumbers()}
        </div>

        <div className="flex sm:hidden items-center space-x-2">
          <span className="bg-purple-600 text-white px-3 py-1 rounded-md font-bold">
            {currentPage}
          </span>
        </div>

        <button
          onClick={() => currentPage < totalPages && paginate(currentPage + 1)}
          className={`px-4 py-2 mx-1 rounded-md transition-colors duration-300 ${
            currentPage === totalPages
              ? "bg-gray-800 text-white cursor-not-allowed opacity-50"
              : "bg-gray-800 text-white hover:bg-gray-700"
          }`}
          disabled={currentPage === totalPages}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
};

// Nuevo componente Dropdown con diseño mejorado
const Dropdown = ({ selectedFilter, setSelectedFilter, setCurrentPage }) => {
  const [isOpen, setIsOpen] = useState(false);

  const categories = ["Familiar", "Amigable", "Profesional", "Casual", "Formal"];

  const handleCategorySelect = (category) => {
    setSelectedFilter(category);
    setCurrentPage(1);
    setIsOpen(false);
  };

  return (
    <div className="relative w-64">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md flex items-center justify-between text-gray-700 hover:bg-gray-50 hover:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-all duration-300 ease-in-out"
        style={{ fontFamily: "Arial, sans-serif", fontSize: "0.9rem" }}
      >
        <span className="text-gray-600 truncate">
          {selectedFilter === "" ? "Selecciona una categoría" : selectedFilter}
        </span>
        <IoIosArrowDown
          className={`text-gray-500 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          size={18}
        />
      </button>

      {isOpen && (
        <div className="absolute w-full mt-1 bg-white border border-gray-200 rounded-md overflow-hidden z-10 shadow-lg backdrop-blur-sm bg-white/95">
          {categories.map((category, index) => (
            <button
              key={index}
              onClick={() => handleCategorySelect(category)}
              className="w-full px-4 py-2 text-sm text-left text-gray-600 hover:bg-gray-50 hover:text-gray-800 focus:outline-none transition-all duration-200 ease-in-out border-b border-gray-100 last:border-b-0"
              style={{ fontFamily: "Arial, sans-serif" }}
            >
              {category}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const TeamPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("");
  const [isOrganizationView, setIsOrganizationView] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [chatPanelMember, setChatPanelMember] = useState(null);
  const membersPerPage = 9;

  const teamMembers = [
    {
      id: 1,
      name: "Sarah Johnson",
      email: "sarah.j@company.com",
      phone: "+1 234 567 890",
      address: "123 Main Street, City, Country",
      progress: 75,
      role: "UI/UX Designer",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
      projects: {
        total: 30,
        completed: 15,
        inProgress: 10,
        waiting: 5,
      },
      internalMessages: 2,
      interactions: 12,
      satisfaction: 85,
      lastActivity: "2024-11-20",
      personalities: {
        Familiar: 35,
        Amigable: 28,
        Profesional: 20,
        Casual: 17,
        Formal: 0,
        topPersonality: "Familiar",
      },
      messages: {
        total: 32,
        lastMessage: "Hola, ¿en qué puedo ayudarte?",
        averageResponseTime: "2.3",
      },
      automatedResponses: 10,
      activeClientsThisMonth: 50,
      favoriteTraining: "Familiar",
      isActive: true,
    },
    {
      id: 2,
      name: "Michael Chen",
      email: "michael.c@company.com",
      phone: "+1 345 678 901",
      address: "456 Elm Street, City, Country",
      progress: 90,
      role: "Frontend Developer",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
      projects: {
        total: 40,
        completed: 25,
        inProgress: 10,
        waiting: 5,
      },
      internalMessages: 5,
      interactions: 20,
      satisfaction: 92,
      lastActivity: "2024-12-05",
      personalities: {
        Familiar: 40,
        Amigable: 25,
        Profesional: 20,
        Casual: 15,
        Formal: 0,
        topPersonality: "Familiar",
      },
      messages: {
        total: 45,
        lastMessage: "He revisado el último commit, todo parece bien.",
        averageResponseTime: "1.8",
      },
      automatedResponses: 15,
      activeClientsThisMonth: 65,
      favoriteTraining: "Profesional",
      isActive: true,
    },
    {
      id: 3,
      name: "Emma Wilson",
      email: "emma.w@company.com",
      phone: "+1 456 789 012",
      address: "789 Oak Avenue, City, Country",
      progress: 60,
      role: "Product Designer",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
      projects: {
        total: 20,
        completed: 8,
        inProgress: 7,
        waiting: 5,
      },
      internalMessages: 1,
      interactions: 8,
      satisfaction: 78,
      lastActivity: "2024-11-18",
      personalities: {
        Familiar: 30,
        Amigable: 30,
        Profesional: 25,
        Casual: 15,
        Formal: 0,
        topPersonality: "Familiar",
      },
      messages: {
        total: 20,
        lastMessage: "Estoy trabajando en el nuevo prototipo.",
        averageResponseTime: "2.5",
      },
      automatedResponses: 5,
      activeClientsThisMonth: 40,
      favoriteTraining: "Amigable",
      isActive: false,
    },
  ];

  const [originalOrder, setOriginalOrder] = useState([]);

  useEffect(() => {
    setOriginalOrder([...teamMembers]);
  }, [teamMembers]);

  const filteredMembers = teamMembers.filter((member) => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === "" ? true : member.favoriteTraining === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  const indexOfLastMember = currentPage * membersPerPage;
  const indexOfFirstMember = indexOfLastMember - membersPerPage;
  let currentMembers = filteredMembers.slice(indexOfFirstMember, indexOfLastMember);
  const totalPages = Math.ceil(filteredMembers.length / membersPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleSelectMember = (member) => {
    setSelectedMember(member);
  };

  const closeChatPanel = () => {
    setChatPanelMember(null);
  };

  const restoreOriginalOrder = () => {
    setIsOrganizationView(false);
    setCurrentPage(1);
  };

  if (!isOrganizationView) {
    currentMembers = [...currentMembers].sort(
      (a, b) =>
        originalOrder.findIndex((m) => m.id === a.id) -
        originalOrder.findIndex((m) => m.id === b.id)
    );
  }

  const renderPageNumbers = () => {
    const pageNumbers = [];

    for (let i = 1; i <= totalPages; i++) {
      pageNumbers.push(
        <button
          key={i}
          onClick={() => paginate(i)}
          className={`px-3 py-1 rounded-md mx-1 transition-colors duration-300 ${
            currentPage === i
              ? "bg-purple-600 text-white"
              : "bg-purple-300 text-gray-800 hover:bg-purple-200"
          }`}
        >
          {i}
        </button>
      );
    }

    return pageNumbers;
  };

  const closeSidePanel = () => {
    setSelectedMember(null);
  };

  return (
    <div className="min-h-screen bg-[#f7f9fa] flex flex-col font-sans relative overflow-hidden">
      <Style />

      <header className="mb-8 p-4 flex flex-col md:flex-row items-start md:items-center justify-between space-y-4 md:space-y-0">
        <div className="flex flex-col md:flex-row md:items-center md:space-x-4 w-full md:w-auto space-y-4 md:space-y-0">
          {/* Dropdown con el diseño mejorado */}
          <Dropdown
            selectedFilter={selectedFilter}
            setSelectedFilter={setSelectedFilter}
            setCurrentPage={setCurrentPage}
          />

          <button
            onClick={() => {
              if (isOrganizationView) {
                restoreOriginalOrder();
              } else {
                setIsOrganizationView(true);
                setCurrentPage(1);
              }
            }}
            className={`px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors duration-300 text-base sm:text-lg ${
              isOrganizationView
                ? "bg-red-500 text-white hover:bg-red-600"
                : "bg-purple-600 text-white hover:bg-purple-700"
            }`}
            style={{ fontFamily: "Arial, sans-serif" }}
          >
            {isOrganizationView ? "Volver a Casillas" : "Organización"}
          </button>
        </div>

        <div className="relative group w-full md:w-auto">
          <input
            type="text"
            placeholder="Buscar miembro del equipo"
            className="pl-10 pr-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:border-purple-500 w-full sm:w-64 md:w-80 lg:w-96 transition-all duration-300 text-base"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            style={{ fontFamily: "Arial, sans-serif" }}
          />
          <svg
            className="absolute left-3 top-3 text-gray-400 h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </div>
      </header>

      <div className="flex-1 p-4 md:p-8 transition-order overflow-auto">
        {!isOrganizationView ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {currentMembers.map((member, index) => (
                <div
                  key={member.id}
                  className={`bg-white rounded-3xl p-6 border-2 border-[#cccccc] relative transition-all duration-300 cursor-pointer group flex flex-col fade-in-slide-up uniform-card`}
                  style={{ animationDelay: `${index * 100}ms`, opacity: 0 }}
                  onClick={() => handleSelectMember(member)}
                >
                  <div className="flex flex-col items-center flex-1">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-24 h-24 rounded-full border-4 border-purple-700 object-cover mb-4"
                    />
                    <h3
                      className="text-xl font-bold text-gray-800 flex items-center justify-center mb-2 truncate"
                      style={{ fontFamily: "Arial, sans-serif" }}
                    >
                      {member.name}
                      <UserStatusIndicator isActive={member.isActive} />
                    </h3>
                    <FavoriteTraining type={member.favoriteTraining} />

                    <div className="w-full flex items-center justify-center mt-2">
                      <span
                        className="text-sm font-semibold text-gray-700"
                        style={{ fontFamily: "Arial, sans-serif" }}
                      >
                        Satisfacción: {member.satisfaction}%
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 mt-2">
                      <FiMessageCircle className="text-purple-600" size={20} title="Mensajes" />
                      <span
                        className="text-sm text-gray-700"
                        style={{ fontFamily: "Arial, sans-serif" }}
                      >
                        {member.interactions} Interacciones
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 mt-auto">
                      <FiCalendar className="text-purple-600" size={20} />
                      <span className="text-sm text-gray-700">
                        {new Date(member.lastActivity).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="absolute top-0 left-0 w-full h-full bg-transparent group-hover:bg-black group-hover:bg-opacity-10 rounded-3xl transition-opacity duration-300"></div>
                </div>
              ))}
            </div>

            <div className="flex justify-center items-center mt-8">
              <button
                onClick={() => currentPage > 1 && paginate(currentPage - 1)}
                className={`px-4 py-2 mx-1 rounded-md transition-colors duration-300 ${
                  currentPage === 1
                    ? "bg-gray-800 text-white cursor-not-allowed opacity-50"
                    : "bg-gray-800 text-white hover:bg-gray-700"
                }`}
                disabled={currentPage === 1}
              >
                Anterior
              </button>

              <div className="hidden sm:flex items-center">
                {renderPageNumbers()}
              </div>

              <div className="flex sm:hidden items-center space-x-2">
                <span className="bg-purple-600 text-white px-3 py-1 rounded-md font-bold">
                  {currentPage}
                </span>
              </div>

              <button
                onClick={() => currentPage < totalPages && paginate(currentPage + 1)}
                className={`px-4 py-2 mx-1 rounded-md transition-colors duration-300 ${
                  currentPage === totalPages
                    ? "bg-gray-800 text-white cursor-not-allowed opacity-50"
                    : "bg-gray-800 text-white hover:bg-gray-700"
                }`}
                disabled={currentPage === totalPages}
              >
                Siguiente
              </button>
            </div>
          </>
        ) : (
          <OrganizationTableView
            teamMembers={filteredMembers}
            handleSelectMember={handleSelectMember}
            currentPage={currentPage}
            paginate={paginate}
            renderPageNumbers={renderPageNumbers}
            totalPages={totalPages}
          />
        )}
      </div>

      <SidePanel
        teamMembers={teamMembers}
        selectedMember={selectedMember}
        onClose={closeSidePanel}
        setChatPanelMember={setChatPanelMember}
      />

      {chatPanelMember && <ChatPanel member={chatPanelMember} onClose={closeChatPanel} />}
    </div>
  );
};

export default TeamPage;