import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "react-beautiful-dnd";
import { FiEdit2, FiCheck, FiTrash2, FiArrowLeft } from "react-icons/fi";
import { Icon } from '@iconify/react';
import 'animate.css';

// ================================
// CONFIGURACIÓN DE BACKEND
// ================================
const BACKEND_URL = "https://uniclick-backend.onrender.com"; 
// Ajusta según tu backend

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Columnas base (nombres comerciales)
const defaultColumns = {
  col1: {
    id: "col1",
    title: "Prospecto Inicial",
    colorFondo: "bg-gradient-to-r from-blue-500 to-indigo-600",
    leads: [],
  },
  col2: {
    id: "col2",
    title: "Contacto",
    colorFondo: "bg-gradient-to-r from-green-500 to-teal-500",
    leads: [],
  },
  col3: {
    id: "col3",
    title: "Negociación",
    colorFondo: "bg-gradient-to-r from-yellow-500 to-amber-500",
    leads: [],
  },
  col4: {
    id: "col4",
    title: "Propuesta",
    colorFondo: "bg-gradient-to-r from-orange-500 to-red-400",
    leads: [],
  },
  col5: {
    id: "col5",
    title: "Compra Completada",
    colorFondo: "bg-gradient-to-r from-red-500 to-pink-500",
    leads: [],
  },
};

// Orden inicial de columnas
const initialColumnOrder = ["col1", "col2", "col3", "col4", "col5"];

// Efecto visual mientras arrastramos
function getItemStyle(isDragging, draggableStyle) {
  // Pequeña escala si se está arrastrando
  return {
    ...draggableStyle,
    transform: isDragging
      ? (draggableStyle?.transform ?? "") + " scale(1.03)"
      : draggableStyle?.transform,
    boxShadow: isDragging ? "0 8px 20px rgba(0,0,0,0.15)" : "none",
    zIndex: isDragging ? 9999 : "auto",
    transition: "transform 0.15s ease, box-shadow 0.15s ease",
  };
}

const CandidateManagement = ({ onSelectConversation }) => {
  const [columns, setColumns] = useState(defaultColumns);
  const [columnOrder, setColumnOrder] = useState(initialColumnOrder);
  const [isLoading, setIsLoading] = useState(true);

  // Para renombrar columnas
  const [renamingColumn, setRenamingColumn] = useState(null);
  const [tempColumnTitle, setTempColumnTitle] = useState("");

  // Contadores
  const [allLeadsCount, setAllLeadsCount] = useState(0); // total leads
  const [chatsCount, setChatsCount] = useState(0);       // total chats
  const [generatedValue, setGeneratedValue] = useState(0); // ejemplo

  // ===========================
  // useEffect: Carga inicial (sin auto-refresh)
  // ===========================
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setIsLoading(true);
        const headers = getAuthHeaders();
        const res = await axios.get(`${BACKEND_URL}/api/get_conversations`, {
          headers,
        });

        const chats = res.data.chats || [];
        setChatsCount(chats.length);

        // Convertir a lead
        const allLeads = chats.map((conv) => ({
          id: conv.id.toString(),
          nombre: conv.name,
          avatar: conv.photo || "https://via.placeholder.com/150",
          mensaje: conv.lastMessage || "",
          stage: null,
        }));
        setAllLeadsCount(allLeads.length);

        // Clonamos la estructura base
        const updated = JSON.parse(JSON.stringify(defaultColumns));
        // Limpiamos
        Object.keys(updated).forEach((colId) => {
          updated[colId].leads = [];
        });

        // Ejemplo: distribuir 8 leads
        const first8 = allLeads.slice(0, 8);
        const remainder = allLeads.slice(8);

        const col1Leads = first8.slice(0, 2);
        const col2Leads = first8.slice(2, 5);
        const col3Leads = first8.slice(5, 8);

        col1Leads.forEach((lead) => {
          lead.stage = "col1";
          updated.col1.leads.push(lead);
        });
        col2Leads.forEach((lead) => {
          lead.stage = "col2";
          updated.col2.leads.push(lead);
        });
        col3Leads.forEach((lead) => {
          lead.stage = "col3";
          updated.col3.leads.push(lead);
        });

        remainder.forEach((lead) => {
          lead.stage = "col1";
          updated.col1.leads.push(lead);
        });

        setColumns(updated);
      } catch (error) {
        console.error("Error al obtener leads:", error);
      } finally {
        setIsLoading(false);
      }
    };

    // Carga una sola vez
    fetchLeads();
  }, []);

  // ===========================
  // Actualizar stage en backend
  // ===========================
  const updateLeadStageInBackend = async (leadId, newStage) => {
    try {
      const headers = getAuthHeaders();
      await axios.patch(
        `${BACKEND_URL}/api/conversations/${leadId}/stage`,
        { stage: newStage },
        { headers }
      );
      console.log(`Lead ${leadId} → stage ${newStage}`);
    } catch (error) {
      console.error("Error al actualizar stage:", error);
    }
  };

  // Truncar mensaje
  const truncateMessage = (msg, maxLength = 30) =>
    msg.length > maxLength ? msg.substring(0, maxLength) + "..." : msg;

  const handleSelectLead = (lead) => {
    if (onSelectConversation) {
      onSelectConversation(lead.id);
    } else {
      console.log("Abrir conversación con ID:", lead.id);
    }
  };

  // Renombrar
  const handleRenameColumn = (e, columnId) => {
    e.preventDefault();
    setColumns((prev) => ({
      ...prev,
      [columnId]: { ...prev[columnId], title: tempColumnTitle },
    }));
    setRenamingColumn(null);
    setTempColumnTitle("");
  };

  // Eliminar columna
  const handleDeleteColumn = (columnId) => {
    setColumns((prev) => {
      const clone = { ...prev };
      delete clone[columnId];
      return clone;
    });
    setColumnOrder((prev) => prev.filter((id) => id !== columnId));
  };

  // Eliminar lead
  const handleDeleteLead = (columnId, leadId) => {
    setColumns((prev) => ({
      ...prev,
      [columnId]: {
        ...prev[columnId],
        leads: prev[columnId].leads.filter((l) => l.id !== leadId),
      },
    }));
  };

  // ===========================
  // Drag & Drop sin animaciones extras
  // ===========================
  const onDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination } = result;

    if (source.droppableId === destination.droppableId) {
      // Misma columna, reorder
      const col = columns[source.droppableId];
      const newLeads = [...col.leads];
      const [removed] = newLeads.splice(source.index, 1);
      newLeads.splice(destination.index, 0, removed);

      setColumns({
        ...columns,
        [source.droppableId]: { ...col, leads: newLeads },
      });
    } else {
      // Distinta columna, sin animaciones “por encima”
      const sourceCol = columns[source.droppableId];
      const destCol = columns[destination.droppableId];
      const sourceLeads = [...sourceCol.leads];
      const destLeads = [...destCol.leads];

      const [removed] = sourceLeads.splice(source.index, 1);
      removed.stage = destination.droppableId;
      destLeads.splice(destination.index, 0, removed);

      setColumns({
        ...columns,
        [sourceCol.id]: { ...sourceCol, leads: sourceLeads },
        [destCol.id]: { ...destCol, leads: destLeads },
      });

      // Llamada a la API
      updateLeadStageInBackend(removed.id, destination.droppableId);
    }
  };

  // Agregar columna
  const handleAddColumn = () => {
    const newColId = "col" + Date.now();
    setColumns((prev) => ({
      ...prev,
      [newColId]: {
        id: newColId,
        title: "Nueva Columna",
        colorFondo: "bg-gradient-to-r from-gray-600 to-gray-700",
        leads: [],
      },
    }));
    setColumnOrder((prev) => [...prev, newColId]);
  };

  // Flecha atrás
  const handleGoBack = () => {
    window.history.go(-1);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-gradient-to-br from-gray-50 to-gray-200">
      
      {/* HEADER */}
      <div className="flex-none border-b-2 border-gray-300 bg-white">
        <div className="p-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          
          {/* IZQUIERDA: Flecha y contenedores */}
          <div className="flex items-center gap-4">
            {/* Flecha atrás */}
            <button
              onClick={handleGoBack}
              className="
                w-10 h-10
                border-2 border-gray-300
                rounded-[5px]
                flex items-center justify-center
                hover:bg-gray-100
                transition-colors
              "
            >
              <FiArrowLeft className="text-gray-600" size={18} />
            </button>

            {/* Stats: total leads, chats, generado */}
            <div className="flex items-center gap-4">
              
              {/* 1) Total leads */}
              <div className="
                flex items-center gap-2
                px-3 py-2
                bg-white/80
                border border-gray-300
                rounded-md
                shadow-sm
                hover:shadow-md
                transition-shadow
              ">
                <Icon icon="mdi:leads" width="24" height="24" className="text-blue-600" />
                <p className="text-base font-bold text-gray-800">
                  {allLeadsCount}
                </p>
                <p className="hidden md:block text-xs text-gray-500">
                  Prospectos
                </p>
              </div>

              {/* 2) Acumulados */}
              <div className="
                flex items-center gap-2
                px-3 py-2
                bg-white/80
                border border-gray-300
                rounded-md
                shadow-sm
                hover:shadow-md
                transition-shadow
              ">
                <Icon icon="mdi:book-account" width="24" height="24" className="text-green-600" />
                <p className="text-base font-bold text-gray-800">
                  {chatsCount}
                </p>
                <p className="hidden md:block text-xs text-gray-500">
                  Acumulados
                </p>
              </div>

              {/* 3) Generado */}
              <div className="
                flex items-center gap-2
                px-3 py-2
                bg-white/80
                border border-gray-300
                rounded-md
                shadow-sm
                hover:shadow-md
                transition-shadow
              ">
                <Icon icon="si:money-fill" width="24" height="24" className="text-yellow-600" />
                <p className="text-base font-bold text-gray-800">
                  {generatedValue}
                </p>
                <p className="hidden md:block text-xs text-gray-500">
                  Generado
                </p>
              </div>
            </div>
          </div>

          {/* DERECHA: Botón “Agregar Columna” */}
          <div className="flex gap-3">
            <button
              onClick={handleAddColumn}
              className="
                flex items-center justify-center gap-2
                px-3 py-2
                bg-white/80
                border border-gray-300
                rounded-md
                shadow-sm
                hover:shadow-md
                transition-shadow
                text-gray-800
                w-10 h-10
                md:w-auto md:h-auto
              "
            >
              <Icon icon="fluent:book-add-20-filled" width="20" height="20" className="text-gray-700" />
              <span className="hidden md:inline text-sm font-semibold">
                Agregar Columna
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* CONTENEDOR PRINCIPAL */}
      <div className="flex-1 overflow-hidden py-4">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mb-4" />
              <p className="text-gray-600">Cargando leads...</p>
            </div>
          </div>
        ) : (
          <div className="h-full px-4 overflow-auto">
            <DragDropContext onDragEnd={onDragEnd}>
              {/* Columnas en vertical en pantallas pequeñas, horizontal en lg */}
              <div className="flex flex-col gap-6 lg:flex-row lg:gap-6 h-full">
                {columnOrder.map((columnId) => {
                  if (!columns[columnId]) return null;
                  const column = columns[columnId];

                  return (
                    <div
                      key={column.id}
                      className="
                        bg-white
                        border border-gray-200
                        rounded-xl
                        shadow-md
                        flex
                        flex-col
                        flex-shrink-0
                        w-full
                        lg:min-w-[400px]
                        lg:max-w-[400px]
                        lg:h-full
                      "
                    >
                      {/* Cabecera de la columna */}
                      <div
                        className={`
                          ${column.colorFondo}
                          p-4 text-white
                          rounded-t-xl shadow-sm
                          flex flex-col gap-2
                        `}
                      >
                        {renamingColumn === column.id ? (
                          <form
                            onSubmit={(e) => handleRenameColumn(e, column.id)}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              className="p-2 rounded text-gray-800 flex-1"
                              value={tempColumnTitle}
                              onChange={(ev) => setTempColumnTitle(ev.target.value)}
                              onBlur={(ev) => handleRenameColumn(ev, column.id)}
                              autoFocus
                            />
                            <button
                              type="submit"
                              className="
                                bg-white text-green-700 p-1 rounded
                                hover:bg-green-100 transition-colors
                              "
                              title="Guardar"
                            >
                              <FiCheck size={16} />
                            </button>
                          </form>
                        ) : (
                          <div className="flex items-center justify-between">
                            <h2 className="font-semibold text-xl truncate">
                              {column.title}
                            </h2>
                            <button
                              onClick={() => {
                                setRenamingColumn(column.id);
                                setTempColumnTitle(column.title);
                              }}
                              className="text-white hover:text-black transition-colors"
                              title="Renombrar columna"
                            >
                              <FiEdit2 size={18} />
                            </button>
                          </div>
                        )}

                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">
                            {column.leads.length} leads
                          </span>
                          <button
                            onClick={() => handleDeleteColumn(column.id)}
                            className="text-white hover:text-black transition-colors"
                            title="Eliminar columna"
                          >
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </div>

                      {/* Zona de leads (Droppable) */}
                      <Droppable droppableId={column.id}>
                        {(provided) => (
                          <div
                            className="
                              p-4 space-y-3
                              flex-1
                              overflow-y-auto
                              scrollbar-thin
                              scrollbar-thumb-rounded
                              scrollbar-thumb-gray-300
                            "
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                          >
                            {column.leads.map((lead, index) => {
                              // Sin animaciones “exiting”/“entering”
                              return (
                                <Draggable
                                  key={lead.id}
                                  draggableId={lead.id}
                                  index={index}
                                >
                                  {(provided, snapshot) => (
                                    <div
                                      ref={provided.innerRef}
                                      {...provided.draggableProps}
                                      {...provided.dragHandleProps}
                                      onClick={() => handleSelectLead(lead)}
                                      style={getItemStyle(
                                        snapshot.isDragging,
                                        provided.draggableProps.style
                                      )}
                                      className="
                                        bg-white border-2 border-purple-600
                                        rounded-lg shadow-sm hover:shadow-md transition-shadow
                                        p-3 flex items-center justify-between
                                        cursor-pointer
                                      "
                                    >
                                      <div className="flex items-center gap-3">
                                        <img
                                          src={lead.avatar}
                                          alt={lead.nombre}
                                          className="
                                            w-12 h-12 rounded-full
                                            object-cover border-2 border-gray-200
                                          "
                                        />
                                        <div>
                                          <h3 className="text-gray-700 font-semibold">
                                            {lead.nombre}
                                          </h3>
                                          <p className="text-sm text-gray-500">
                                            {truncateMessage(lead.mensaje, 40)}
                                          </p>
                                        </div>
                                      </div>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteLead(column.id, lead.id);
                                        }}
                                        className="
                                          text-gray-400 hover:text-red-600
                                          ml-3 transition-colors
                                        "
                                        title="Eliminar contacto"
                                      >
                                        <FiTrash2 size={16} />
                                      </button>
                                    </div>
                                  )}
                                </Draggable>
                              );
                            })}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </div>
                  );
                })}
              </div>
            </DragDropContext>
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateManagement;
