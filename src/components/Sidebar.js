"use client"

import { useState, useEffect, useRef } from "react"
import { FaArrowLeft, FaArrowRight } from "react-icons/fa"
import { Icon } from "@iconify/react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import io from "socket.io-client"

import VideoPlayer from "./VideoPlayer"
import Estadisticas from "./Estadisticas"
import Tutoriales from "./Tutoriales"
import VoiceProfileDashboard from "./VoiceProfileDashboard"
import Calendar from "./Calendar"
import Loader from "./Loader"

// ================================
// CONFIGURACIÓN DE BACKEND
// ================================
const BACKEND_URL = "https://uniclick-backend.onrender.com"

// Construye la URL completa para un avatar parcial
const buildFullAvatarUrl = (partialUrl) => {
  if (!partialUrl) return ""
  if (
    partialUrl.startsWith("http://") ||
    partialUrl.startsWith("https://") ||
    partialUrl.startsWith("data:")
  ) {
    return partialUrl
  }
  return `${BACKEND_URL}/${partialUrl}`
}

// Detecta si es dispositivo móvil/tablet
const isTabletOrMobileDevice = () => {
  if (typeof navigator !== "undefined") {
    return /iPad|iPhone|iPod|Android|webOS|BlackBerry|Windows Phone|Opera Mini|IEMobile/i.test(
      navigator.userAgent
    )
  }
  return false
}

// ===============================
// Panel “Dashboard” (modo claro/oscuro) - (Tablero Principal)
// ===============================
const DashboardPanel = ({ isDarkMode }) => {
  const [showBanner, setShowBanner] = useState(true)

  // Ejemplo de tarjetas de facturación
  const dashboardStats = {
    facturasEmitidas: {
      title: "Facturas Emitidas",
      value: "$0",
      growth: "+0%",
      icon: "material-symbols:receipt-long",
      color: "from-green-400 to-green-600",
    },
    cobrosRealizados: {
      title: "Cobros Realizados",
      value: "$0",
      growth: "+0%",
      icon: "material-symbols:paid",
      color: "from-blue-400 to-blue-600",
    },
    pagosPendientes: {
      title: "Pagos Pendientes",
      value: "$0",
      growth: "+0%",
      icon: "material-symbols:hourglass-top",
      color: "from-purple-400 to-purple-600",
    },
    totalFacturado: {
      title: "Total Facturado",
      value: "$0",
      growth: "+0%",
      icon: "material-symbols:account-balance",
      color: "from-orange-400 to-orange-600",
    },
  }

  const estadosFacturas = [
    { name: "Pendiente", usage: 0, color: "bg-pink-500", interactions: 0 },
    { name: "Pagada", usage: 0, color: "bg-blue-500", interactions: 0 },
    { name: "Vencida", usage: 0, color: "bg-green-500", interactions: 0 },
    { name: "Cancelada", usage: 0, color: "bg-yellow-500", interactions: 0 },
    { name: "Reembolsada", usage: 0, color: "bg-purple-500", interactions: 0 },
  ]

  const statistics = {
    monthlyBilling: {
      value: "$0",
      change: "+0%",
      label: "Facturación Mensual",
    },
    paymentRate: {
      value: "0%",
      change: "+0%",
      label: "Tasa de Pago",
    },
    averagePaymentTime: {
      value: "0d",
      change: "-0d",
      label: "Tiempo Prom. de Cobro",
    },
    averageInvoiceAmount: {
      value: "$0",
      change: "+0.0",
      label: "Monto Prom. de Factura",
    },
    unpaidRate: {
      value: "0%",
      change: "0%",
      label: "Tasa de Morosidad",
    },
    commonPaymentMethod: {
      value: "Transferencia",
      change: "80%",
      label: "Método de Pago más Común",
    },
  }

  const tableData = []

  return (
    <div className="p-6 space-y-6 animate-fadeIn">
      {/* Banner superior */}
      {showBanner && (
        <div className="rounded-[20px] p-[2px] bg-gradient-to-r from-[#ff9114] to-[#ff9114] mb-6">
          <div
            className="relative h-[240px] rounded-[20px] overflow-hidden bg-cover bg-center"
            style={{ backgroundImage: "url('img/Banner-pc.jpg')" }}
          >
            <button
              onClick={() => setShowBanner(false)}
              className={`absolute top-3 right-3 w-9 h-9 rounded-full ${
                isDarkMode
                  ? "bg-[#162c45] text-gray-100 hover:bg-[#1a3755]"
                  : "bg-white text-gray-600 hover:bg-gray-100"
              } flex items-center justify-center transition focus:outline-none focus:ring-2 focus:ring-gray-300`}
            >
              <Icon icon="iconamoon:close-thin" width="24" height="24" />
            </button>
          </div>
        </div>
      )}

      {/* Tarjetas de estadísticas rápidas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 w-full">
        {Object.entries(dashboardStats).map(([key, stat]) => (
          <div
            key={key}
            className={`
              transform hover:scale-105 transition-all duration-300 rounded-[20px] p-6 border-2 h-auto w-full cursor-pointer group flex flex-col justify-between
              ${isDarkMode ? "bg-[#1e3b58] border-[#1f425f]" : "bg-white border-gray-200"}
            `}
          >
            <div
              className={`w-14 h-14 rounded-full bg-gradient-to-r ${stat.color} flex items-center justify-center mb-4`}
            >
              <Icon icon={stat.icon} className="text-white text-2xl" />
            </div>
            <h3
              className={`text-lg mb-2 font-semibold ${
                isDarkMode ? "text-gray-200" : "text-gray-700"
              }`}
            >
              {stat.title}
            </h3>
            <div className="flex items-end justify-between">
              <span
                className={`text-3xl font-bold ${
                  isDarkMode ? "text-white" : "text-gray-800"
                }`}
              >
                {stat.value}
              </span>
              <span className="text-green-400 font-medium">{stat.growth}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Estados de Facturas */}
      <div
        className={`rounded-[20px] p-8 border-2 w-full animate-slideUp ${
          isDarkMode ? "bg-[#1e3b58] border-[#1f425f]" : "bg-white border-gray-200"
        }`}
      >
        <h3
          className={`text-2xl font-bold mb-6 ${
            isDarkMode ? "text-white" : "text-gray-800"
          }`}
        >
          Estados de Facturas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {estadosFacturas.map((estado) => (
            <div key={estado.name} className="group relative">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className={isDarkMode ? "text-gray-200" : "text-gray-600"}>
                    {estado.name}
                  </span>
                  <span
                    className={`${
                      isDarkMode ? "text-white" : "text-gray-800"
                    } font-medium`}
                  >
                    {estado.usage}%
                  </span>
                </div>
                <div
                  className={`h-4 ${
                    isDarkMode ? "bg-[#162c45]" : "bg-gray-200"
                  } rounded-full overflow-hidden`}
                >
                  <div
                    className={`h-full ${estado.color} transition-all duration-1000 ease-out`}
                    style={{ width: `${estado.usage}%` }}
                  />
                </div>
              </div>
              <div
                className={`
                  opacity-0 group-hover:opacity-100 transition-opacity duration-300 absolute -top-12 left-1/2 transform -translate-x-1/2 px-3 py-1 rounded-lg text-sm whitespace-nowrap
                  ${isDarkMode ? "bg-gray-800 text-white" : "bg-gray-700 text-white"}
                `}
              >
                {estado.interactions} facturas
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Estadísticas de Facturación */}
      <div
        className={`rounded-[20px] p-8 border-2 w-full ${
          isDarkMode ? "bg-[#1e3b58] border-[#1f425f]" : "bg-white border-gray-200"
        }`}
      >
        <h3
          className={`text-2xl font-bold mb-6 ${
            isDarkMode ? "text-white" : "text-gray-800"
          }`}
        >
          Estadísticas de Facturación
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
          {Object.entries(statistics).map(([key, stat]) => (
            <div
              key={key}
              className={`p-6 rounded-xl border-2 ${
                isDarkMode ? "bg-[#162c45] border-[#1f425f]" : "bg-gray-100 border-gray-200"
              }`}
            >
              <div className="flex flex-col">
                <span
                  className={`text-2xl font-extrabold ${
                    isDarkMode ? "text-white" : "text-gray-800"
                  }`}
                >
                  {stat.value}
                </span>
                <span className="text-sm text-green-400 font-medium">{stat.change}</span>
                <span
                  className={`mt-2 text-sm font-semibold ${
                    isDarkMode ? "text-gray-200" : "text-gray-700"
                  }`}
                >
                  {stat.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabla de Historial de Facturas */}
      <div
        className={`rounded-[20px] p-8 border-2 w-full overflow-x-auto ${
          isDarkMode ? "bg-[#1e3b58] border-[#1f425f]" : "bg-white border-gray-200"
        }`}
      >
        <div className="flex justify-between items-center mb-6">
          <h3
            className={`text-2xl font-bold ${
              isDarkMode ? "text-white" : "text-gray-800"
            }`}
          >
            Historial de Facturas
          </h3>
          <span
            className={`text-sm ${
              isDarkMode ? "text-gray-200" : "text-gray-500"
            }`}
          >
            (Ejemplo, sin datos reales)
          </span>
        </div>
        <table className="min-w-full text-left">
          <thead>
            <tr className={isDarkMode ? "bg-[#162c45]" : "bg-gray-50"}>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Factura ID
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Cliente
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Monto
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Fecha
              </th>
            </tr>
          </thead>
          <tbody
            className={`text-sm ${
              isDarkMode
                ? "divide-y divide-[#1f425f] text-white"
                : "divide-y divide-gray-200 text-gray-700"
            }`}
          >
            {tableData.length === 0 ? (
              <tr>
                <td className="px-4 py-3" colSpan={5}>
                  No hay registros de facturas.
                </td>
              </tr>
            ) : (
              tableData.map((factura, idx) => (
                <tr
                  key={idx}
                  className={
                    isDarkMode ? "border-b border-[#1f425f]" : "border-b border-gray-200"
                  }
                >
                  <td className="px-4 py-3">{factura.facturaId}</td>
                  <td className="px-4 py-3">{factura.cliente}</td>
                  <td className="px-4 py-3">{factura.monto}</td>
                  <td className="px-4 py-3">{factura.estado}</td>
                  <td className="px-4 py-3">{factura.fecha}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ========================================================================
// Paneles secundarios existentes (Ejemplos)
// ========================================================================
const VoiceAiPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <VoiceProfileDashboard />
    </div>
  )
}
const CalendarPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <Calendar />
    </div>
  )
}
const EstadisticasPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <Estadisticas />
    </div>
  )
}
const ProjectsPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Reportes</h2>
      <p>Aquí iría tu módulo de reportes.</p>
    </div>
  )
}
const TutorialesPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <Tutoriales />
    </div>
  )
}

// ========================================================================
// Paneles secundarios NUEVOS (placeholders) para las secciones agregadas
// ========================================================================
const ClientesPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Clientes</h2>
      <p>Aquí iría la sección de Clientes.</p>
    </div>
  )
}
const ProductosPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Productos</h2>
      <p>Aquí iría la sección de Productos.</p>
    </div>
  )
}
const ComprobantesPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Comprobantes</h2>
      <p>Aquí iría la sección de Comprobantes.</p>
    </div>
  )
}
const CotizacionesPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Cotizaciones</h2>
      <p>Aquí iría la sección de Cotizaciones.</p>
    </div>
  )
}
const SucursalesPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Sucursales</h2>
      <p>Aquí iría la sección de Sucursales.</p>
    </div>
  )
}
const ImportarPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Importar</h2>
      <p>Aquí iría la sección para Importar.</p>
    </div>
  )
}
const FoliosPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Folios</h2>
      <p>Aquí iría la sección de Folios.</p>
    </div>
  )
}
const SellosDigitalesPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Sellos digitales</h2>
      <p>Aquí iría la sección de Sellos Digitales.</p>
    </div>
  )
}
const MisComprasPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Mis compras</h2>
      <p>Aquí iría la sección de Mis Compras.</p>
    </div>
  )
}
const UsuariosPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Usuarios</h2>
      <p>Aquí iría la sección de Usuarios.</p>
    </div>
  )
}
const EmisoresPanel = ({ isDarkMode }) => {
  return (
    <div className={`p-6 animate-fadeIn ${isDarkMode ? "text-white" : "text-gray-800"}`}>
      <h2 className="text-2xl font-bold">Emisores</h2>
      <p>Aquí iría la sección de Emisores.</p>
    </div>
  )
}

// ===========================
// SIDEBAR PRINCIPAL
// ===========================
const Sidebar = () => {
  const navigate = useNavigate()
  // Modo claro / modo oscuro
  const [isDarkMode, setIsDarkMode] = useState(true)
  const [isOpen, setIsOpen] = useState(true)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("dashboard")
  const [loading, setLoading] = useState(false)
  const [showVideoPopup, setShowVideoPopup] = useState(false)
  const [showFeedbackModal, setShowFeedbackModal] = useState(false)
  const [feedbackText, setFeedbackText] = useState("")

  const [userProfile, setUserProfile] = useState({
    id: null,
    name: "Username",
    username: "",
    avatar: "/img/User.png",
    email: "",
  })

  const socketRef = useRef(null)

  // Fetch de perfil y configuración de socket
  useEffect(() => {
    if (isTabletOrMobileDevice()) {
      setIsOpen(false)
    } else {
      setIsOpen(true)
      setIsMobileMenuOpen(false)
    }

    const token = localStorage.getItem("token")
    fetchUserProfile(token)

    socketRef.current = io(BACKEND_URL, { withCredentials: true })
    socketRef.current.on("profile-updated", (data) => {
      if (data?.userId && data?.userId === userProfile.id) {
        setUserProfile((prev) => ({
          ...prev,
          name: data.full_name || prev.name,
          username: data.username || prev.username,
          avatar: data.avatar_url ? buildFullAvatarUrl(data.avatar_url) : prev.avatar,
          email: data.email || prev.email,
        }))
      }
    })

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
    // eslint-disable-next-line
  }, [])

  async function fetchUserProfile(token) {
    try {
      const headers = {}
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }
      const { data } = await axios.get(`${BACKEND_URL}/api/user`, {
        headers,
        withCredentials: true,
      })
      if (data && data.user) {
        setUserProfile({
          id: data.user.id,
          name: data.user.full_name || data.user.username || "Usuario",
          username: data.user.username || "",
          avatar: data.user.avatar_url ? buildFullAvatarUrl(data.user.avatar_url) : "/img/User.png",
          email: data.user.email || "",
        })
      }
    } catch (err) {
      console.log("Error al obtener el perfil:", err)
    }
  }

  // Popup de video al cargar la sección "dashboard" por primera vez
  useEffect(() => {
    const videoPopupDismissed = localStorage.getItem("videoPopupDismissed")
    if (activeSection === "dashboard" && !videoPopupDismissed) {
      setLoading(true)
      const timer = setTimeout(() => {
        setLoading(false)
        setShowVideoPopup(true)
      }, 1500)
      return () => clearTimeout(timer)
    } else {
      setLoading(false)
    }
  }, [activeSection])

  const handleCloseVideoPopup = () => {
    setShowVideoPopup(false)
    localStorage.setItem("videoPopupDismissed", "true")
  }

  // Modal Feedback
  const openFeedbackModal = () => setShowFeedbackModal(true)
  const closeFeedbackModal = () => setShowFeedbackModal(false)
  const handleSubmitFeedback = () => {
    alert("¡Enviado exitosamente!")
    setFeedbackText("")
    setShowFeedbackModal(false)
  }

  // Toggle sidebar Desktop
  const toggleSidebarDesktop = () => {
    if (!isTabletOrMobileDevice()) {
      setIsOpen(!isOpen)
    }
  }

  // Render de contenidos
  const renderContent = () => {
    if (loading) return <Loader />

    switch (activeSection) {
      case "dashboard":
        return <DashboardPanel isDarkMode={isDarkMode} />
      case "voiceAi":
        return <VoiceAiPanel isDarkMode={isDarkMode} />
      case "Calendar":
        return <CalendarPanel isDarkMode={isDarkMode} />
      case "tutorials":
        return <TutorialesPanel isDarkMode={isDarkMode} />
      case "estadisticas":
        return <EstadisticasPanel isDarkMode={isDarkMode} />
      case "projects":
        return <ProjectsPanel isDarkMode={isDarkMode} />

      // Paneles nuevos
      case "Leads": // se mantiene ID "Leads"
        return <ClientesPanel isDarkMode={isDarkMode} />
      case "productos":
        return <ProductosPanel isDarkMode={isDarkMode} />
      case "comprobantes":
        return <ComprobantesPanel isDarkMode={isDarkMode} />
      case "cotizaciones":
        return <CotizacionesPanel isDarkMode={isDarkMode} />
      case "sucursales":
        return <SucursalesPanel isDarkMode={isDarkMode} />
      case "importar":
        return <ImportarPanel isDarkMode={isDarkMode} />
      case "folios":
        return <FoliosPanel isDarkMode={isDarkMode} />
      case "sellosDigitales":
        return <SellosDigitalesPanel isDarkMode={isDarkMode} />
      case "misCompras":
        return <MisComprasPanel isDarkMode={isDarkMode} />
      case "usuarios":
        return <UsuariosPanel isDarkMode={isDarkMode} />
      case "emisores":
        return <EmisoresPanel isDarkMode={isDarkMode} />

      default:
        return (
          <div className={`p-6 ${isDarkMode ? "text-white" : "text-gray-800"}`}>
            Selecciona una opción del menú.
          </div>
        )
    }
  }

  // Navegación interna
  const handleNavigation = (id) => {
    if (id === "Chats") {
      return navigate("/chat")
    }
    if (id === "Leads") {
      return navigate("/leads")
    }
    if (id === "settings") {
      return navigate("/settings")
    }
    if (id === "personality") {
      return navigate("/training")
    }
    setActiveSection(id)

    if (isTabletOrMobileDevice()) {
      setIsMobileMenuOpen(false)
    }
  }

  // Clases globales para cambiar el fondo
  const mainContainerClasses = isDarkMode
    ? "bg-[#162c45] text-white"
    : "bg-white text-gray-800"

  // Clases color sidebar
  const sidebarClasses = isDarkMode
    ? "bg-[#162c45] border-[#1f425f]"
    : "bg-white border-gray-200"

  // Clases color header
  const headerClasses = isDarkMode
    ? "bg-[#162c45] border-[#1f425f] text-white"
    : "bg-white border-gray-200 text-gray-800"

  // Secciones del Menú con 15 ítems en total
  const menuSections = [
    // ====== PRIMER BLOQUE: DASHBOARD ======
    {
      sectionLabel: "DASHBOARD",
      items: [
        {
          icon: "ph:house",
          label: "Tablero principal",
          id: "dashboard",
        },
      ],
    },
    // ====== FACTURACIÓN ======
    {
      sectionLabel: "FACTURACIÓN",
      items: [
        {
          icon: "ph:users",
          label: "Clientes",
          id: "Leads",
        },
        {
          icon: "ph:shopping-cart",
          label: "Productos",
          id: "productos",
        },
        {
          icon: "ph:file-text",
          label: "Comprobantes",
          id: "comprobantes",
        },
        {
          icon: "ph:file",
          label: "Cotizaciones",
          id: "cotizaciones",
        },
        {
          icon: "ph:map-pin",
          label: "Sucursales",
          id: "sucursales",
        },
      ],
    },
    // ====== ADMINISTRACIÓN ======
    {
      sectionLabel: "ADMINISTRACIÓN",
      items: [
        {
          icon: "ph:gear",
          label: "Configuración",
          id: "settings",
        },
        {
          icon: "ph:download-simple",
          label: "Importar",
          id: "importar",
        },
        {
          icon: "ph:files",
          label: "Folios",
          id: "folios",
        },
        {
          icon: "ph:stamp",
          label: "Sellos digitales",
          id: "sellosDigitales",
        },
        {
          icon: "ph:briefcase",
          label: "Mis compras",
          id: "misCompras",
        },
      ],
    },
    // ====== GENERAL ======
    {
      sectionLabel: "GENERAL",
      items: [
        {
          icon: "ph:user-gear",
          label: "Usuarios",
          id: "usuarios",
        },
        {
          icon: "ph:user-plus",
          label: "Emisores",
          id: "emisores",
        },
      ],
    },
    // ====== REPORTES ======
    {
      sectionLabel: "REPORTES",
      items: [
        {
          icon: "ph:file-text",
          label: "Comprobantes",
          id: "projects", // se reutiliza este panel a modo de ejemplo
        },
      ],
    },
    // ====== AYUDA ======
    {
      sectionLabel: "AYUDA",
      items: [
        {
          icon: "ph:question",
          label: "Manuales de ayuda",
          id: "tutorials",
        },
      ],
    },
  ]

  return (
    <div className={`flex min-h-screen ${mainContainerClasses}`}>
      {/* SIDEBAR IZQUIERDA */}
      <div
        className={`
          fixed inset-y-0 left-0 z-40 transition-all duration-300 ease-in-out
          border-r overflow-y-auto
          ${sidebarClasses}
          ${
            isTabletOrMobileDevice()
              ? isMobileMenuOpen
                ? "translate-x-0 w-72"
                : "-translate-x-full w-72"
              : isOpen
              ? "w-72 lg:w-80"
              : "w-20"
          }
        `}
        style={{ height: "100vh" }}
      >
        <div className="flex flex-col h-full">
          {/* Encabezado */}
          <div className="relative" style={{ minHeight: "60px" }}>
            {((!isTabletOrMobileDevice() && isOpen) ||
              (isTabletOrMobileDevice() && isMobileMenuOpen)) && (
              <div className="absolute top-1/2 transform -translate-y-1/2 left-4 flex items-center">
                <img
                  src={isDarkMode ? "img/logo-oscuro.png" : "img/logo-claro.png"}
                  alt="Logo"
                  className="h-10 object-contain"
                />
              </div>
            )}
            {!isTabletOrMobileDevice() && (
              <button
                onClick={toggleSidebarDesktop}
                className={`absolute top-1/2 transform -translate-y-1/2
                  w-[35px] h-[35px] rounded-lg flex items-center justify-center
                  focus:outline-none focus:ring-2 focus:ring-gray-300
                  border-2
                  ${
                    isDarkMode
                      ? "bg-[#162c45] border-[#1f425f] text-white hover:bg-[#1a3755]"
                      : "bg-white border-gray-200 text-gray-600 hover:bg-gray-100"
                  }
                  ${isOpen ? "right-4" : "left-1/2 -translate-x-1/2"}
                `}
              >
                {isOpen ? <FaArrowLeft /> : <FaArrowRight />}
              </button>
            )}
          </div>

          {/* Perfil de usuario */}
          <div className="rounded-[10px] mx-3 md:mx-4 flex items-center mb-4">
            <img
              src={userProfile.avatar || "/placeholder.svg"}
              alt="User Avatar"
              className={`object-cover rounded-[10px] border-2 border-[#ff9114] cursor-pointer transition-transform duration-300 h-10 w-10 md:h-12 md:w-12 hover:scale-105`}
              onClick={() => navigate("/settings")}
            />
            {((!isTabletOrMobileDevice() && isOpen) ||
              (isTabletOrMobileDevice() && isMobileMenuOpen)) && (
              <div className="flex flex-col ml-3">
                <span
                  className={`${
                    isDarkMode ? "text-gray-100" : "text-gray-800"
                  } font-medium`}
                >
                  {userProfile.name}
                </span>
                {userProfile.username && (
                  <span
                    className={`text-sm ${
                      isDarkMode ? "text-gray-200" : "text-gray-600"
                    }`}
                  >
                    @{userProfile.username}
                  </span>
                )}
                <span
                  className={`text-sm ${
                    isDarkMode ? "text-gray-200" : "text-gray-600"
                  }`}
                >
                  {userProfile.email}
                </span>
              </div>
            )}
          </div>

          {/* Botón "Nueva Factura" (ejemplo) */}
          <div className="p-3 md:p-4">
            <button
              className={`
                w-full h-12 md:h-14 bg-[#ff9114] hover:bg-[#e07e00] text-white
                rounded-[10px] transition-all duration-200 transform hover:-translate-y-0.5
                focus:outline-none focus:ring-2 focus:ring-[#ff9114]
                text-base md:text-lg font-light flex items-center justify-center gap-3
              `}
              onClick={() => navigate("/training")}
            >
              <Icon icon="typcn:plus-outline" width="24" height="24" className="text-white" />
              {((!isTabletOrMobileDevice() && isOpen) ||
                (isTabletOrMobileDevice() && isMobileMenuOpen)) && "Nueva Factura"}
            </button>
          </div>

          {/* Navegación principal con secciones e ítems */}
          <nav className="flex-1 px-2 md:px-3">
            {menuSections.map((section, index) => (
              <div key={index} className="mb-6 md:mb-8">
                {/* Título de la sección */}
                {section.sectionLabel &&
                  ((isOpen && !isTabletOrMobileDevice()) ||
                    (isMobileMenuOpen && isTabletOrMobileDevice())) && (
                    <h3
                      className={`px-3 mb-3 md:mb-4 text-xs font-medium uppercase tracking-wider ${
                        isDarkMode ? "text-gray-200" : "text-gray-400"
                      }`}
                    >
                      {section.sectionLabel}
                    </h3>
                  )}
                <ul className="space-y-1 md:space-y-[5px]">
                  {section.items.map((item) => (
                    <li key={item.id}>
                      <button
                        onClick={() => handleNavigation(item.id)}
                        className={`
                          w-full h-12 md:h-14 flex items-center px-3 md:px-4 rounded-[10px]
                          transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300
                          ${
                            activeSection === item.id
                              ? isDarkMode
                                ? "bg-[#203b54] text-[#ff9114]"
                                : "bg-[#fff0d9] text-[#ff9114]"
                              : isDarkMode
                              ? "text-gray-200 hover:bg-[#1a3755]"
                              : "text-gray-600 hover:bg-gray-100"
                          }
                        `}
                      >
                        <Icon
                          icon={item.icon}
                          width="24"
                          height="24"
                          className={`
                            ${
                              (!isTabletOrMobileDevice() && isOpen) ||
                              (isTabletOrMobileDevice() && isMobileMenuOpen)
                                ? "text-lg md:text-xl"
                                : "text-xl md:text-2xl mx-auto"
                            }
                            ${
                              activeSection === item.id
                                ? "text-[#ff9114]"
                                : isDarkMode
                                ? "text-gray-200"
                                : "text-gray-600"
                            }
                          `}
                        />
                        {((!isTabletOrMobileDevice() && isOpen) ||
                          (isMobileMenuOpen && isTabletOrMobileDevice)) && (
                          <span className="ml-3 md:ml-4 font-light tracking-wide">
                            {item.label}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* SECCIÓN DERECHA (MAIN) */}
      <div
        className={`
          flex-1 transition-all duration-300 w-full
          ${isTabletOrMobileDevice() ? "" : isOpen ? "lg:ml-80" : "lg:ml-20"}
        `}
      >
        {/* Header */}
        <header
          className={`sticky top-0 z-30 h-16 px-6 flex items-center flex-nowrap flex-none border-b
            ${headerClasses}
          `}
        >
          <h2 className="text-xl font-semibold">
            {activeSection === "dashboard"
              ? "Tablero principal"
              : activeSection === "Leads"
              ? "Clientes"
              : activeSection}
          </h2>

          <div className="ml-auto flex items-center gap-2">
            {/* Botón Modo Claro / Modo Oscuro */}
            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`
                rounded-[10px] focus:outline-none focus:ring-2 focus:ring-gray-300 transition flex items-center justify-center
                ${isTabletOrMobileDevice() ? "w-10 h-10" : "px-4 py-2"} border-2
                ${
                  isDarkMode
                    ? "bg-[#203b54] border-[#1f425f] text-[#ff9114] hover:bg-[#1a3755]"
                    : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                }
              `}
            >
              <Icon
                icon={isDarkMode ? "solar:sun-bold-duotone" : "solar:moon-bold"}
                width="24"
                height="24"
              />
              {!isTabletOrMobileDevice() && (
                <span className="ml-2">
                  {isDarkMode ? "Modo Claro" : "Modo Oscuro"}
                </span>
              )}
            </button>

            {/* Botón Feedback */}
            <button
              type="button"
              onClick={openFeedbackModal}
              className={`
                rounded-[10px] focus:outline-none focus:ring-2 focus:ring-gray-300 transition flex items-center justify-center
                ${
                  isTabletOrMobileDevice() ? "w-10 h-10" : "px-4 py-2"
                } border-2
                ${
                  isDarkMode
                    ? "bg-[#162c45] border-[#1f425f] text-white hover:bg-[#1a3755]"
                    : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                }
              `}
            >
              <Icon icon="mdi:feedback" width="24" height="24" />
              {!isTabletOrMobileDevice() && <span className="ml-2">Feedback</span>}
            </button>

            {/* Botón menú móvil */}
            {isTabletOrMobileDevice() && (
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`
                  flex items-center justify-center w-10 h-10 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-gray-300 transition relative z-50 border-2
                  ${
                    isDarkMode
                      ? "bg-[#162c45] border-[#1f425f] text-white hover:bg-[#1a3755]"
                      : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                  }
                `}
              >
                {isMobileMenuOpen ? (
                  <FaArrowLeft className="text-xl" />
                ) : (
                  <FaArrowRight className="text-xl" />
                )}
              </button>
            )}
          </div>
        </header>

        {/* CONTENEDOR PRINCIPAL */}
        <div className="relative w-full h-full">
          {loading && <Loader />}
          {!loading && <div className="pt-4 px-4 lg:px-6">{renderContent()}</div>}
        </div>
      </div>

      {/* MODAL FEEDBACK */}
      {showFeedbackModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div
            className={`
              rounded-xl p-6 w-full sm:max-w-md md:max-w-lg mx-4 relative border
              ${isDarkMode ? "bg-[#1e3b58] border-[#1f425f]" : "bg-white border-gray-200"}
            `}
          >
            <button
              onClick={closeFeedbackModal}
              className={`
                absolute top-4 right-4 transition
                ${
                  isDarkMode
                    ? "text-gray-200 hover:text-gray-100"
                    : "text-gray-600 hover:text-gray-800"
                }
              `}
            >
              <Icon icon="material-symbols:close" width="24" height="24" />
            </button>
            <h2
              className={`text-xl font-semibold mb-4 ${
                isDarkMode ? "text-white" : "text-gray-800"
              }`}
            >
              Sugerencias o feedback
            </h2>
            <textarea
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Comparte tus comentarios..."
              className={`
                w-full h-32 border-2 rounded-lg p-4 focus:outline-none resize-none
                ${
                  isDarkMode
                    ? "border-[#ff9114] bg-[#162c45] text-white focus:border-[#e07e00]"
                    : "border-gray-300 bg-gray-100 text-gray-800 focus:border-gray-400"
                }
              `}
            />
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeFeedbackModal}
                className={`
                  px-4 py-2 rounded-lg transition
                  ${
                    isDarkMode
                      ? "border border-[#1f425f] text-gray-100 hover:bg-[#203b54]"
                      : "border border-gray-300 text-gray-600 hover:bg-gray-100"
                  }
                `}
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmitFeedback}
                className="px-4 py-2 bg-[#ff9114] text-white font-semibold rounded-lg hover:bg-[#e07e00] transition"
              >
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP DE VIDEOPLAYER */}
      {showVideoPopup && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black bg-opacity-50">
          <VideoPlayer onClose={handleCloseVideoPopup} />
        </div>
      )}
    </div>
  )
}

export default Sidebar