import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import * as chrono from "chrono-node"; // Usamos el parser (se recomienda instalar: npm install chrono-node)
import {
  IoMdAdd,
  IoMdClose,
  IoMdTrash,
  IoMdCreate,
  IoMdSearch,
  IoMdOptions,
  IoMdCheckmark,
} from "react-icons/io";

/* ================================
 *  FUNCIONES UTILITARIAS
 * ================================ */

// Genera un color aleatorio en formato #HEX
const getRandomColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

// Genera un color más claro a partir de uno base (para fondos suaves)
const getLightColor = (color) => {
  const bigint = parseInt(color.slice(1), 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  const lightR = Math.min(255, Math.floor(r + (255 - r) * 0.8));
  const lightG = Math.min(255, Math.floor(g + (255 - g) * 0.8));
  const lightB = Math.min(255, Math.floor(b + (255 - b) * 0.8));
  return `rgb(${lightR}, ${lightG}, ${lightB})`;
};

// Días en español para la cabecera de la vista mensual
const spanishDays = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/* ================================
 *  PARSER DE DISPONIBILIDAD NATURAL
 * ================================ */
// En esta versión se recorre todo el arreglo de resultados para obtener la fecha mínima y la fecha máxima
// Además se utiliza una expresión regular flexible para extraer intervalos de tiempo.
const parseBulkAvailability = (text) => {
  // Usamos el parser en español para extraer fechas
  const results = chrono.es.parse(text, new Date(), { forwardDate: true });
  if (!results.length) return null;

  let minDate = null;
  let maxDate = null;
  results.forEach((result) => {
    const start = result.start.date();
    if (!minDate || start < minDate) {
      minDate = start;
    }
    if (result.end) {
      const end = result.end.date();
      if (!maxDate || end > maxDate) {
        maxDate = end;
      }
    } else {
      if (!maxDate || start > maxDate) {
        maxDate = start;
      }
    }
  });
  if (!minDate || !maxDate) return null;

  // Expresión regular para capturar intervalos de tiempo en distintos formatos,
  // por ejemplo: "desde 9 am a las 12 pm", "de 9am hasta las 12pm", etc.
  const timeRegex = /(?:desde|de)\s+(?:las?\s+)?(\d{1,2}(?::\d{2})?\s*(?:AM|PM|am|pm))\s*(?:hasta|a(?:\s+las)?)\s+(\d{1,2}(?::\d{2})?\s*(?:AM|PM|am|pm))/gi;
  const intervals = [];
  let match;
  while ((match = timeRegex.exec(text)) !== null) {
    intervals.push({
      startTime: match[1].trim(),
      endTime: match[2].trim(),
    });
  }
  if (intervals.length === 0) return null;
  return { startDate: minDate, endDate: maxDate, intervals };
};

/* ================================
 *  COMPONENTE: BulkAvailabilityInput
 * ================================ */
const BulkAvailabilityInput = ({ onBulkAdd }) => {
  const [bulkText, setBulkText] = useState("");

  const handleSubmit = () => {
    const parsed = parseBulkAvailability(bulkText);
    if (!parsed) {
      alert("No se pudieron extraer fechas o intervalos válidos. Por favor, revisa el formato.");
      return;
    }
    const { startDate, endDate, intervals } = parsed;
    // Genera un arreglo de días desde startDate hasta endDate.
    const datesArray = [];
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      datesArray.push(new Date(d));
    }
    onBulkAdd(datesArray, intervals);
    setBulkText("");
  };

  return (
    <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-2xl shadow-xl mt-2">
      <p className="text-sm text-gray-700 mb-2">
        Escribe la disponibilidad en lenguaje natural.<br />
        Ejemplo: <em>"tienes disponible desde el 10 de febrero del 2025 hasta el 28 de febrero del 2025 desde las 9 am a las 12 pm y desde las 5 pm a las 8 pm"</em>
      </p>
      <div className="flex">
        <input
          type="text"
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          placeholder="Ingresa la disponibilidad..."
          className="w-full p-2 border border-gray-300 rounded-l focus:outline-none"
        />
        <button
          onClick={handleSubmit}
          className="px-4 py-2 bg-blue-500 text-white rounded-r hover:bg-blue-600 transition-colors"
        >
          Agregar
        </button>
      </div>
    </div>
  );
};

/* ================================
 *  CELDA DEL CALENDARIO
 * ================================ */
const CalendarCell = ({
  day,
  currentMonth,
  events,
  categoryStyles,
  filterCategory,
  searchTerm,
  openModal,
}) => {
  if (day === null) {
    return (
      <div className="min-h-[120px] md:min-h-[100px] w-full border-r border-b border-gray-200 p-2 bg-gray-50" />
    );
  }

  const dateKey = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const dayEvents = events[dateKey] || [];

  const filteredEvents = dayEvents
    .filter((event) => filterCategory === "all" || event.category === filterCategory)
    .filter((event) => event.title.toLowerCase().includes(searchTerm.toLowerCase()));

  const hasMoreEvents = filteredEvents.length > 3;
  const displayEvents = filteredEvents.slice(0, 3);

  return (
    <div
      className="min-h-[120px] md:min-h-[100px] w-full border-r border-b border-gray-200 p-2 bg-white rounded-lg cursor-pointer hover:bg-purple-50 transition-colors"
      onClick={() => openModal(day)}
      onKeyPress={(e) => e.key === "Enter" && openModal(day)}
      role="button"
      tabIndex={0}
      aria-label={`Eventos del día ${day}`}
    >
      <div className="flex justify-between items-start">
        <span className="text-xs md:text-sm text-gray-800 font-semibold">{day}</span>
      </div>
      <div className="mt-1 space-y-1 flex flex-col">
        {displayEvents.map((event) => (
          <motion.div
            key={event.id}
            whileHover={{ scale: 1.02 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-5 border rounded text-[11px] md:text-[12px] px-2 py-1 flex items-center shadow-sm w-full transition-all duration-300 hover:bg-opacity-90"
            style={{
              borderColor: categoryStyles[event.category]?.borderColor || "#000",
              backgroundColor: categoryStyles[event.category]?.backgroundColor || "#fff",
            }}
          >
            {event.profileImg && (
              <img
                src={event.profileImg}
                alt="Profile"
                className="w-4 h-4 rounded-full object-cover border border-white shadow-sm"
              />
            )}
            <span className="truncate flex-1 ml-1 text-gray-700">{event.title}</span>
          </motion.div>
        ))}
        {hasMoreEvents && (
          <span className="text-blue-500 text-[12px] underline hover:text-blue-700 transition-colors border border-blue-500 rounded px-1 py-0.5">
            +{filteredEvents.length - 3} eventos
          </span>
        )}
      </div>
    </div>
  );
};

/* ================================
 *  MODAL DETALLE DE DÍA
 * ================================ */
const MonthlyDayDetailsModal = ({
  day,
  events,
  onClose,
  onEdit,
  onDelete,
  onAdd,
  categoryStyles,
}) => {
  if (!day) return null;

  const dateString = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
  const dayEvents = events[dateString] || [];
  const monthName = new Date(day.getFullYear(), day.getMonth(), day.getDate()).toLocaleString("default", { month: "long" });

  const [form, setForm] = useState({
    id: null,
    title: "",
    category: "important",
    day: day.getDate(),
    profileImg: "",
    note: "",
    time: "",
    isAvailable: false,
  });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (day) {
      setForm({
        id: null,
        title: "",
        category: "important",
        day: day.getDate(),
        profileImg: "",
        note: "",
        time: "",
        isAvailable: false,
      });
      setIsEditing(false);
    }
  }, [day]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      onEdit({ ...form });
    } else {
      onAdd({ ...form, id: Date.now() });
    }
    setForm({
      id: null,
      title: "",
      category: "important",
      day: day.getDate(),
      profileImg: "",
      note: "",
      time: "",
      isAvailable: false,
    });
    setIsEditing(false);
  };

  const startEdit = (event) => {
    setForm(event);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setForm({
      id: null,
      title: "",
      category: "important",
      day: day.getDate(),
      profileImg: "",
      note: "",
      time: "",
      isAvailable: false,
    });
    setIsEditing(false);
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-white rounded-2xl shadow-2xl w-11/12 max-w-md mx-auto p-6 relative overflow-auto max-h-[90vh]"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.8 }}
        >
          <button
            className="absolute top-4 right-4 text-gray-700 hover:text-gray-900 text-2xl"
            onClick={onClose}
            aria-label="Cerrar Modal"
          >
            &times;
          </button>
          <h2 className="text-center text-lg font-bold text-gray-800 mb-4">
            {day.getDate()} de {monthName}
          </h2>
          {dayEvents.length === 0 ? (
            <p className="text-gray-700 text-center mb-4">No hay eventos para este día.</p>
          ) : (
            <div className="space-y-4 max-h-60 overflow-y-auto mb-4">
              {dayEvents.map((event) => (
                <div key={event.id} className="flex items-start space-x-3">
                  <div
                    className="flex-shrink-0 flex items-center justify-center rounded-full h-4 w-4"
                    style={{
                      border: `1px solid ${categoryStyles[event.category]?.borderColor || "#000"}`,
                      backgroundColor: categoryStyles[event.category]?.backgroundColor || "#fff",
                    }}
                  ></div>
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-800 flex justify-between items-center">
                      {event.title}
                      <div className="flex space-x-2">
                        <button
                          onClick={() => startEdit(event)}
                          className="text-blue-500 hover:text-blue-700"
                          aria-label={`Editar evento ${event.title}`}
                        >
                          <IoMdCreate />
                        </button>
                        <button
                          onClick={() => onDelete(event.id)}
                          className="text-red-500 hover:text-red-700"
                          aria-label={`Eliminar evento ${event.title}`}
                        >
                          <IoMdTrash />
                        </button>
                      </div>
                    </h3>
                    <p className="text-xs text-gray-600">
                      {categoryStyles[event.category]?.labelText || event.category}
                    </p>
                    {event.time && (
                      <p className="text-xs text-gray-500">{event.time}</p>
                    )}
                    {event.note && (
                      <p className="text-xs text-gray-700 italic">{event.note}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4">
            <h3 className="text-sm font-medium mb-2 text-gray-800">
              {isEditing ? "Editar Evento" : "Añadir Nuevo Evento"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label htmlFor="title" className="block text-xs font-medium text-gray-700">
                  Título
                </label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className="mt-1 block w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div>
                <label htmlFor="category" className="block text-xs font-medium text-gray-700">
                  Categoría
                </label>
                <input
                  type="text"
                  name="category"
                  id="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  placeholder="Ej: important, work, etc."
                  className="mt-1 block w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div>
                <label htmlFor="time" className="block text-xs font-medium text-gray-700">
                  Hora (opcional)
                </label>
                <input
                  type="text"
                  name="time"
                  id="time"
                  value={form.time}
                  onChange={handleChange}
                  placeholder="Ej: 10:00 AM"
                  className="mt-1 block w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div>
                <label htmlFor="note" className="block text-xs font-medium text-gray-700">
                  Nota (opcional)
                </label>
                <textarea
                  name="note"
                  id="note"
                  value={form.note}
                  onChange={handleChange}
                  placeholder="Comentarios adicionales"
                  className="mt-1 block w-full px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isAvailable"
                  name="isAvailable"
                  checked={form.isAvailable}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isAvailable: e.target.checked }))
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isAvailable" className="ml-2 block text-xs font-medium text-gray-700">
                  Marcar como disponibilidad
                </label>
              </div>
              <div className="flex justify-end space-x-2">
                {isEditing && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-3 py-1 bg-gray-300 text-gray-700 rounded-md text-sm hover:bg-gray-400 transition-colors"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  className="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600 flex items-center space-x-1 transition-colors"
                >
                  <IoMdAdd />
                  <span>{isEditing ? "Actualizar" : "Añadir"}</span>
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ================================
 *  BARRA DE BÚSQUEDA (ICONO LUPA)
 * ================================ */
const SearchBar = ({ showSearchBar, setShowSearchBar, searchTerm, setSearchTerm }) => (
  <motion.div initial={{ scale: 0.9 }} whileHover={{ scale: 1.05 }} className="relative">
    <motion.button
      whileHover={{ backgroundColor: "#F3E8FF" }}
      onClick={() => setShowSearchBar(!showSearchBar)}
      className="p-2.5 bg-purple-100 rounded-full border border-purple-200 shadow-sm transition-all duration-300 hover:shadow-md"
      aria-label="Toggle Search"
    >
      <IoMdSearch className="text-purple-600" size={18} />
    </motion.button>
    <AnimatePresence>
      {showSearchBar && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="absolute right-0 top-full mt-2 z-50"
        >
          <div className="flex items-center bg-white rounded-full shadow-lg border border-purple-200 overflow-hidden">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar eventos..."
              className="w-40 h-10 px-4 py-2 focus:outline-none text-sm"
              aria-label="Buscar eventos"
            />
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowSearchBar(false)}
              className="p-2 text-purple-600 hover:text-purple-800"
              aria-label="Cerrar Búsqueda"
            >
              <IoMdClose size={18} />
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

/* ================================
 *  BOTÓN BULK AVAILABILITY
 * ================================ */
const BulkAvailabilityButton = ({ showBulkInput, toggleBulkInput }) => (
  <motion.button
    onClick={toggleBulkInput}
    whileHover={{ backgroundColor: "#F3E8FF" }}
    className="p-2.5 bg-purple-100 rounded-full border border-purple-200 shadow-sm transition-all duration-300 hover:shadow-md"
    aria-label="Mostrar disponibilidad en lote"
  >
    <IoMdCheckmark className="text-green-600 text-xl" />
  </motion.button>
);

/* ================================
 *  FILTRO DE CATEGORÍAS (ICONO AJUSTES)
 * ================================ */
const CategoryFilter = ({
  showCategoryFilter,
  setShowCategoryFilter,
  filterCategory,
  setFilterCategory,
  categoryStyles,
}) => (
  <motion.div initial={{ scale: 0.9 }} whileHover={{ scale: 1.05 }} className="relative">
    <motion.button
      whileHover={{ backgroundColor: "#F3E8FF" }}
      onClick={() => setShowCategoryFilter(!showCategoryFilter)}
      className="p-2.5 bg-purple-100 rounded-full border border-purple-200 shadow-sm transition-all duration-300 hover:shadow-md"
      aria-label="Toggle Filters"
    >
      <IoMdOptions className="text-purple-600" size={18} />
    </motion.button>
    <AnimatePresence>
      {showCategoryFilter && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-xl p-3 z-60 w-44"
        >
          <div className="space-y-2">
            <motion.button
              whileHover={{ x: 5 }}
              transition={{ type: "spring", stiffness: 300 }}
              onClick={() => setFilterCategory("all")}
              className={`w-full px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center space-x-2 ${
                filterCategory === "all"
                  ? "bg-purple-100 text-purple-700"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span>Todos</span>
            </motion.button>
            {Object.entries(categoryStyles).map(([key, value]) => (
              <motion.button
                key={key}
                whileHover={{ x: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                onClick={() => setFilterCategory(key)}
                className={`w-full px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center space-x-2 ${
                  filterCategory === key
                    ? "bg-purple-100 text-purple-700"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: value.borderColor }}
                />
                <span>{value.labelText}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
);

/* ================================
 *  ENCABEZADO DEL CALENDARIO
 * ================================ */
const MonthlyHeader = ({
  showSearchBar,
  setShowSearchBar,
  searchTerm,
  setSearchTerm,
  showCategoryFilter,
  setShowCategoryFilter,
  filterCategory,
  setFilterCategory,
  categoryStyles,
  currentMonth,
  prevMonth,
  nextMonth,
  showBulkInput,
  toggleBulkInput,
}) => {
  const monthName = currentMonth.toLocaleString("default", { month: "long" });
  const year = currentMonth.getFullYear();
  return (
    <div className="flex flex-col md:flex-row items-center justify-between mb-6 relative z-20 gap-4">
      <div className="flex items-center gap-4">
        <button
          onClick={prevMonth}
          className="px-4 py-2 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors"
          disabled={currentMonth.getMonth() === 0}
        >
          Anterior
        </button>
        <span className="text-2xl font-bold text-gray-800">
          {monthName} {year}
        </span>
        <button
          onClick={nextMonth}
          className="px-4 py-2 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors"
          disabled={currentMonth.getMonth() === 11}
        >
          Siguiente
        </button>
      </div>
      <div className="flex gap-2 items-center">
        <SearchBar
          showSearchBar={showSearchBar}
          setShowSearchBar={setShowSearchBar}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
        <CategoryFilter
          showCategoryFilter={showCategoryFilter}
          setShowCategoryFilter={setShowCategoryFilter}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          categoryStyles={categoryStyles}
        />
        <BulkAvailabilityButton showBulkInput={showBulkInput} toggleBulkInput={toggleBulkInput} />
      </div>
    </div>
  );
};

/* ================================
 *  COMPONENTE PRINCIPAL CALENDARIO
 * ================================ */
const Calendar = () => {
  // Estado del mes actual (inicialmente enero 2025)
  const [currentMonth, setCurrentMonth] = useState(new Date("2025-01-01"));

  // Estados de eventos y estilos
  const [events, setEvents] = useState({});
  const [categoryStyles, setCategoryStyles] = useState({
    important: {
      borderColor: "#E69835",
      backgroundColor: getLightColor("#E69835"),
      labelText: "Importante",
      color: "#E69835",
    },
    personal: {
      borderColor: "#3A72B4",
      backgroundColor: getLightColor("#3A72B4"),
      labelText: "Personal",
      color: "#3A72B4",
    },
    work: {
      borderColor: "#65A91B",
      backgroundColor: getLightColor("#65A91B"),
      labelText: "Trabajo",
      color: "#65A91B",
    },
    meeting: {
      borderColor: "#8A2BE2",
      backgroundColor: getLightColor("#8A2BE2"),
      labelText: "Reunión",
      color: "#8A2BE2",
    },
    celebration: {
      borderColor: "#FF8C00",
      backgroundColor: getLightColor("#FF8C00"),
      labelText: "Celebración",
      color: "#FF8C00",
    },
    holiday: {
      borderColor: "#DC143C",
      backgroundColor: getLightColor("#DC143C"),
      labelText: "Festivo",
      color: "#DC143C",
    },
    available: {
      borderColor: "#2E8B57",
      backgroundColor: getLightColor("#2E8B57"),
      labelText: "Disponible",
      color: "#2E8B57",
    },
  });

  // Estados para filtro, búsqueda, modal y entrada bulk
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [showCategoryFilter, setShowCategoryFilter] = useState(false);
  const [selectedDay, setSelectedDay] = useState(null);
  const [showBulkInput, setShowBulkInput] = useState(false);

  // Carga y guardado en localStorage
  useEffect(() => {
    const storedEvents = localStorage.getItem("events");
    const storedCategories = localStorage.getItem("categoryStyles");
    if (storedEvents) setEvents(JSON.parse(storedEvents));
    if (storedCategories) {
      const parsedCategories = JSON.parse(storedCategories);
      const updatedCategories = Object.fromEntries(
        Object.entries(parsedCategories).map(([key, value]) => [
          key,
          { ...value, backgroundColor: getLightColor(value.color) },
        ])
      );
      setCategoryStyles((prev) => ({ ...prev, ...updatedCategories }));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("events", JSON.stringify(events));
    localStorage.setItem("categoryStyles", JSON.stringify(categoryStyles));
  }, [events, categoryStyles]);

  // Navegación de meses (limitado al 2025)
  const nextMonth = () => {
    const next = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
    if (next.getFullYear() === 2025) setCurrentMonth(next);
  };
  const prevMonth = () => {
    const prev = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
    if (prev.getFullYear() === 2025) setCurrentMonth(prev);
  };

  // Cálculo de la grilla de días
  const getFirstDayOfMonthLocal = (date) =>
    new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const getDaysInMonthLocal = (date) =>
    new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDay = getFirstDayOfMonthLocal(currentMonth);
  const daysInMonth = getDaysInMonthLocal(currentMonth);
  const days = Array.from({ length: 42 }, (_, i) => {
    const day = i - (firstDay - 1);
    return day > 0 && day <= daysInMonth ? day : null;
  });

  // Funciones CRUD de eventos
  const openModal = (day) => {
    setSelectedDay(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day));
  };
  const closeModal = () => {
    setSelectedDay(null);
  };

  const addEvent = (event, forcedDateStr = null) => {
    if (event.isAvailable) event.category = "available";
    const dateString = forcedDateStr
      ? forcedDateStr
      : `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}-${String(event.day).padStart(2, "0")}`;
    setEvents((prev) => ({
      ...prev,
      [dateString]: [...(prev[dateString] || []), event],
    }));
    if (!categoryStyles[event.category]) {
      const newColor = getRandomColor();
      setCategoryStyles((prev) => ({
        ...prev,
        [event.category]: {
          borderColor: newColor,
          backgroundColor: getLightColor(newColor),
          labelText: event.category.charAt(0).toUpperCase() + event.category.slice(1),
          color: newColor,
        },
      }));
    }
  };

  const editEvent = (updatedEvent, forcedDateStr = null) => {
    const dateString = forcedDateStr
      ? forcedDateStr
      : `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}-${String(updatedEvent.day).padStart(2, "0")}`;
    setEvents((prev) => ({
      ...prev,
      [dateString]: prev[dateString].map((ev) =>
        ev.id === updatedEvent.id ? updatedEvent : ev
      ),
    }));
    if (!categoryStyles[updatedEvent.category]) {
      const newColor = getRandomColor();
      setCategoryStyles((prev) => ({
        ...prev,
        [updatedEvent.category]: {
          borderColor: newColor,
          backgroundColor: getLightColor(newColor),
          labelText: updatedEvent.category.charAt(0).toUpperCase() + updatedEvent.category.slice(1),
          color: newColor,
        },
      }));
    }
  };

  const deleteEvent = (eventId, forcedDateStr = null) => {
    if (!selectedDay) return;
    const dateString = forcedDateStr
      ? forcedDateStr
      : `${selectedDay.getFullYear()}-${String(selectedDay.getMonth() + 1).padStart(2, "0")}-${String(selectedDay.getDate()).padStart(2, "0")}`;
    setEvents((prev) => ({
      ...prev,
      [dateString]: prev[dateString].filter((ev) => ev.id !== eventId),
    }));
  };

  // Función para agregar disponibilidad en lote usando texto natural.
  // Se obtienen todas las fechas (mínima y máxima) y se crean eventos para cada intervalo en cada día del rango.
  const handleBulkAdd = (datesArray, intervals) => {
    datesArray.forEach((date) => {
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      intervals.forEach((interval) => {
        let timeText = interval.startTime;
        if (interval.endTime) {
          timeText += " - " + interval.endTime;
        }
        addEvent(
          {
            id: Date.now() + Math.random(),
            title: "Disponible",
            category: "available",
            day: date.getDate(),
            time: timeText,
            note: "",
            isAvailable: true,
          },
          dateStr
        );
      });
    });
  };

  // Alterna la visibilidad del input bulk
  const toggleBulkInput = () => {
    setShowBulkInput((prev) => !prev);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Encabezado con navegación, búsqueda, filtros y botón bulk */}
        <MonthlyHeader
          showSearchBar={showSearchBar}
          setShowSearchBar={setShowSearchBar}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          showCategoryFilter={showCategoryFilter}
          setShowCategoryFilter={setShowCategoryFilter}
          filterCategory={filterCategory}
          setFilterCategory={setFilterCategory}
          categoryStyles={categoryStyles}
          currentMonth={currentMonth}
          prevMonth={prevMonth}
          nextMonth={nextMonth}
          showBulkInput={showBulkInput}
          toggleBulkInput={toggleBulkInput}
        />
        {/* Input Bulk Availability desplegable */}
        <AnimatePresence>
          {showBulkInput && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              <BulkAvailabilityInput onBulkAdd={handleBulkAdd} />
            </motion.div>
          )}
        </AnimatePresence>
        {/* Calendario */}
        <div className="rounded-xl p-4 md:p-6 overflow-x-auto">
          <div className="grid grid-cols-7 border-l border-t border-gray-200 rounded-lg min-w-[800px]">
            {spanishDays.map((day) => (
              <div
                key={day}
                className="h-[30px] flex items-center justify-center text-[11px] md:text-sm font-medium text-gray-600 border-r border-b border-gray-200 bg-white"
              >
                {day}
              </div>
            ))}
            {days.map((day, index) => (
              <CalendarCell
                key={index}
                day={day}
                currentMonth={currentMonth}
                events={events}
                categoryStyles={categoryStyles}
                filterCategory={filterCategory}
                searchTerm={searchTerm}
                openModal={openModal}
              />
            ))}
          </div>
        </div>
      </div>
      {/* Modal para agregar/editar evento */}
      <MonthlyDayDetailsModal
        day={selectedDay}
        events={events}
        onClose={closeModal}
        onEdit={editEvent}
        onDelete={deleteEvent}
        onAdd={addEvent}
        categoryStyles={categoryStyles}
      />
    </div>
  );
};

export default Calendar;
