// src/components/ChatInterface.jsx

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import {
  BsThreeDotsVertical,
  BsCheck2All,
  BsSearch,
} from "react-icons/bs";
import {
  FaWhatsapp,
  FaPlus,
  FaCheck,
  FaTimes,
  FaStickerMule,
  FaMicrophone,
  FaStop,
  FaPlay,
  FaPause,
  FaImage,
  FaVideo,
  FaFile,
  FaArrowLeft,
  FaGlobe,
  FaUserCog,
} from "react-icons/fa";
import { MdClose } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { IoSend } from "react-icons/io5";
import axios from "axios";
import { io } from "socket.io-client";
import { Icon } from "@iconify/react";

// Para las animaciones de alertas
import { CSSTransition, TransitionGroup } from "react-transition-group";

import VideoPlayer from "./VideoTutorial";
import Loader from "./Loader"; // Tu componente Loader

// -----------------------
// URL de tu backend (NO TOCAR)
// -----------------------
const BACKEND_URL = "https://uniclick-backend.onrender.com";

// -----------------------
// Socket.IO (NO TOCAR)
// -----------------------
const socket = io(BACKEND_URL, {
  withCredentials: true,
});

// -----------------------
// getAuthHeaders (NO TOCAR)
// -----------------------
function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// -----------------------
// safeStartsWith (NO TOCAR)
// -----------------------
function safeStartsWith(value, prefix) {
  return typeof value === "string" && value.length > 0
    ? value.startsWith(prefix)
    : false;
}

// ─────────────────────────────────────────────────────────────
// Mapeo de categorías a imágenes para las personalidades
// ─────────────────────────────────────────────────────────────
const CATEGORY_IMAGES = {
  Familiar: "img/Familiar.webp",
  Amigable: "img/Social.webp",
  Empresarial: "img/Emprearial.webp",
  Formal: "img/Personal.webp",
  Creala: "img/Creala.webp",
  default: "img/default-personality.webp",
};

const ChatInterface = () => {
  // ----------------------------------------------------------
  // useRefs
  // ----------------------------------------------------------
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // ----------------------------------------------------------
  // useStates
  // ----------------------------------------------------------
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [chatMessages, setChatMessages] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [aiEnabled, setAiEnabled] = useState(false);

  const [showPersonalityModal, setShowPersonalityModal] = useState(false);
  const [selectedPersonalidadIds, setSelectedPersonalidadIds] = useState([]);
  const [personalidades, setPersonalidades] = useState([]);

  const [attachments, setAttachments] = useState([]);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);

  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 1024);
  const [showChatList, setShowChatList] = useState(true);

  const [isRecording, setIsRecording] = useState(false);
  const [isPlusHovered, setIsPlusHovered] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("channel");
  const [selectedBox, setSelectedBox] = useState(null);

  const [installedApps, setInstalledApps] = useState([
    {
      id: 0,
      title: "WhatsApp",
      icon: FaWhatsapp,
      color: "#25D366",
      description: "Conecta y chatea instantáneamente.",
      loginUrl: "#",
    },
    {
      id: 1,
      title: "Navegador Web",
      icon: FaGlobe,
      color: "#FFA500",
      description: "Abre sitios de internet.",
      loginUrl: "#",
    },
  ]);

  const [showContactMenuFor, setShowContactMenuFor] = useState(null);
  const [contactIdForPersonality, setContactIdForPersonality] = useState(null);
  const [showContactPersonalityModal, setShowContactPersonalityModal] = useState(false);

  const [message, setMessage] = useState("");

  // VideoTutorial
  const [showVideoTutorial, setShowVideoTutorial] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [showLinkedSuccess, setShowLinkedSuccess] = useState(false);

  // NUEVO: Estado para detectar sesión cerrada de WhatsApp
  const [showWhatsAppClosed, setShowWhatsAppClosed] = useState(false);

  // Estado para determinar si ya se cargaron los chats
  const [initialLoaded, setInitialLoaded] = useState(false);

  // ----------------------------------------------------------
  // Estados para simulación de carga en cada chat
  // ----------------------------------------------------------
  const [isLoading, setIsLoading] = useState(false);
  const [loadedChatsSet, setLoadedChatsSet] = useState(new Set());

  // ----------------------------------------------------------
  // ALERTAS: Estado y funciones
  // ----------------------------------------------------------
  const [alerts, setAlerts] = useState([]);
  const navigate = useNavigate();
  const showAlert = (type, msg) => {
    const newAlert = { id: Date.now(), type, message: msg };
    setAlerts((prev) => [...prev, newAlert]);
    setTimeout(() => {
      removeAlert(newAlert.id);
    }, 3500);
  };

  const removeAlert = (id) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  };

  // ----------------------------------------------------------
  // useCallbacks
  // ----------------------------------------------------------
  const loadPersonalidades = useCallback(async () => {
    try {
      const headers = { ...getAuthHeaders() };
      const response = await axios.get(`${BACKEND_URL}/api/personalidades`, {
        headers,
      });
      setPersonalidades(response.data.personalidades || []);
    } catch (error) {
      console.error("Error cargando personalidades:", error.message);
    }
  }, []);

  const loadChatsFromDB = useCallback(async () => {
    try {
      const headers = { ...getAuthHeaders() };
      const res = await axios.get(`${BACKEND_URL}/api/get_conversations`, {
        headers,
      });
      if (res.data && res.data.chats) {
        setChats(res.data.chats);
      }
      setInitialLoaded(true);
    } catch (error) {
      console.error("Error al cargar conversaciones:", error.message);
      setInitialLoaded(true);
    }
  }, []);

  // ----------------------------------------------------------
  // useEffects
  // ----------------------------------------------------------
  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 1024);
    };
    window.addEventListener("resize", handleResize);

    loadPersonalidades();
    loadChatsFromDB();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
    };
  }, [loadPersonalidades, loadChatsFromDB]);

  // Socket: QR + desconexión
  useEffect(() => {
    socket.on("qr-code", (qr) => {
      if (qr && qr.startsWith("data:image/png;base64,")) {
        setQrCode(qr);
        setShowVideoTutorial(true);
      } else {
        showAlert("error", "El QR recibido no es una imagen válida");
      }
    });

    socket.on("session-ready", (ready) => {
      if (ready) {
        setQrCode(null);
        setShowVideoTutorial(false);
        setShowLinkedSuccess(true); // "WhatsApp vinculado"
      }
    });

    socket.on("session-closed", () => {
      setShowWhatsAppClosed(true);
    });

    return () => {
      socket.off("qr-code");
      socket.off("session-ready");
      socket.off("session-closed");
    };
  }, []);

  // Socket: new-message => actualizar/crear chat y mensajes
  useEffect(() => {
    const handleNewMessage = (data) => {
      const {
        conversationId,
        from,
        message,
        timestamp,
        isAI,
        isSticker,
        media,
      } = data;

      // Actualizar o crear chat sin depender de selectedChat
      setChats((prevChats) => {
        const chatIndex = prevChats.findIndex((c) => c.id === conversationId);
        let updatedChats = [...prevChats];
        if (chatIndex === -1) {
          const newChat = {
            id: conversationId,
            externalId: from.id,
            name: from.name,
            photo: from.photo || "",
            lastMessage: isSticker ? "Sticker" : message,
            timestamp,
            unreadCount: 1,
          };
          updatedChats = [newChat, ...prevChats];
        } else {
          const updatedChat = { ...updatedChats[chatIndex] };
          updatedChat.lastMessage = isSticker ? "Sticker" : message;
          updatedChat.timestamp = timestamp;
          // Incrementar el contador de no leídos si el chat no está seleccionado
          if (selectedChat !== updatedChat.id) {
            updatedChat.unreadCount = (updatedChat.unreadCount || 0) + 1;
          }
          updatedChats.splice(chatIndex, 1);
          updatedChats = [updatedChat, ...updatedChats];
        }
        return updatedChats;
      });

      // Guardar mensaje
      setChatMessages((prevMessages) => {
        const chatKey = conversationId;
        const newMessage = {
          id: Date.now(),
          sender: isAI ? "IA" : from.name,
          photo: from.photo || "",
          content: message,
          attachments: media
            ? [
                {
                  mimeType: media.mimeType,
                  data: media.data,
                  filename: media.filename,
                },
              ]
            : [],
          timestamp: new Date(timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          status: "received",
          isSender: isAI,
          isAI: isAI || false,
          isSticker,
        };
        return {
          ...prevMessages,
          [chatKey]: [...(prevMessages[chatKey] || []), newMessage],
        };
      });
    };

    socket.on("new-message", handleNewMessage);
    return () => {
      socket.off("new-message", handleNewMessage);
    };
  }, []); // Sin dependencia para que siempre esté activo

  // Socket: personalidades / chats
  useEffect(() => {
    socket.on("personalities-updated", () => {
      loadPersonalidades();
    });
    socket.on("chats-updated", () => {
      loadChatsFromDB();
    });
    return () => {
      socket.off("personalities-updated");
      socket.off("chats-updated");
    };
  }, [loadPersonalidades, loadChatsFromDB]);

  // ----------------------------------------------------------
  // Funciones
  // ----------------------------------------------------------
  const getPersonalityStyle = () => "ring-green-400";

  const handleChatSelection = async (chatId) => {
    setSelectedChat(chatId);
    if (isMobileView) setShowChatList(false);
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId ? { ...chat, unreadCount: 0 } : chat
      )
    );

    if (!loadedChatsSet.has(chatId)) {
      setIsLoading(true);
      try {
        const headers = { ...getAuthHeaders() };
        const resp = await axios.get(
          `${BACKEND_URL}/api/get_messages?conversationId=${chatId}`,
          { headers }
        );
        if (resp.data && resp.data.success && Array.isArray(resp.data.messages)) {
          const loadedMessages = resp.data.messages.map((m) => {
            const isAI = m.sender_type === "ia";
            const isSticker = m.text_content === "Sticker";
            const isSender = m.sender_type !== "user";
            const createdAt = new Date(m.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
            return {
              id: m.id,
              sender: isAI ? "IA" : "Contacto",
              photo: "",
              content: m.text_content || "",
              attachments: [],
              timestamp: createdAt,
              status: "received",
              isSender,
              isAI,
              isSticker,
            };
          });
          setChatMessages((prev) => ({
            ...prev,
            [chatId]: loadedMessages,
          }));
        }
      } catch (err) {
        console.error("Error cargando mensajes:", err);
      } finally {
        setTimeout(() => {
          setIsLoading(false);
          setLoadedChatsSet((prev) => new Set(prev).add(chatId));
        }, 1500);
      }
    }
  };

  const handleDeleteConversation = async (conversationId) => {
    try {
      const headers = { ...getAuthHeaders() };
      await axios.post(
        `${BACKEND_URL}/api/delete_conversation`,
        { conversationId },
        { headers }
      );
      setChats((prev) => prev.filter((c) => c.id !== conversationId));
      setChatMessages((prev) => {
        const newState = { ...prev };
        delete newState[conversationId];
        return newState;
      });
      if (selectedChat === conversationId) {
        setSelectedChat(null);
      }
      showAlert("info", "Chat eliminado");
    } catch (error) {
      showAlert("error", "Error al eliminar la conversación");
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const newAttachments = files.map((file) => {
      const reader = new FileReader();
      return new Promise((resolve) => {
        reader.onload = () => {
          resolve({
            file,
            type: file.type.split("/")[0],
            mimeType: file.type,
            data: reader.result.split(",")[1],
            filename: file.name,
            preview:
              file.type.startsWith("image") ||
              file.type.startsWith("audio")
                ? URL.createObjectURL(file)
                : null,
          });
        };
        reader.readAsDataURL(file);
      });
    });
    Promise.all(newAttachments).then((results) => {
      setAttachments((prev) => [...prev, ...results]);
    });
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const activateGlobalAI = async () => {
    try {
      const headers = { ...getAuthHeaders() };
      await axios.post(`${BACKEND_URL}/api/activate_ai`, {}, { headers });
      setAiEnabled(true);
      showAlert("success", "IA activada globalmente");
    } catch {
      showAlert("error", "Error al activar la IA");
    }
  };

  const deactivateGlobalAI = async () => {
    try {
      const headers = { ...getAuthHeaders() };
      await axios.post(`${BACKEND_URL}/api/deactivate_ai`, {}, { headers });
      setAiEnabled(false);
      showAlert("success", "IA desactivada globalmente");
    } catch {
      showAlert("error", "Error al desactivar la IA");
    }
  };

  const handleSendMessage = async () => {
    if (!selectedChat) {
      showAlert("error", "Selecciona un chat primero");
      return;
    }
    if (message.trim() || attachments.length > 0) {
      const preparedAttachments = attachments.map((att) => ({
        mimeType: att.mimeType,
        data: att.data,
        filename: att.filename,
      }));
      const newMessage = {
        id: Date.now(),
        sender: "Tú",
        content: message,
        attachments,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        status: "sent",
        isSender: true,
        isAI: false,
      };
      setChatMessages((prev) => ({
        ...prev,
        [selectedChat]: [...(prev[selectedChat] || []), newMessage],
      }));
      try {
        const headers = { ...getAuthHeaders() };
        const externalId =
          chats.find((c) => c.id === selectedChat)?.externalId || selectedChat;
        await axios.post(
          `${BACKEND_URL}/api/send_message`,
          {
            to: externalId,
            message: message.trim(),
            attachments: preparedAttachments,
          },
          { headers }
        );
        showAlert("success", "Mensaje enviado");
      } catch {
        showAlert("error", "Error al enviar el mensaje");
      }
      setMessage("");
      setAttachments([]);
    }
  };

  const handleSendAudioMessage = async (audioFile) => {
    if (!selectedChat) {
      showAlert("error", "Selecciona un chat para enviar audio");
      return;
    }
    const newMessage = {
      id: Date.now(),
      sender: "Tú",
      content: "",
      attachments: [audioFile],
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      status: "sent",
      isSender: true,
      isAI: false,
    };
    setChatMessages((prev) => ({
      ...prev,
      [selectedChat]: [...(prev[selectedChat] || []), newMessage],
    }));
    try {
      const headers = { ...getAuthHeaders() };
      const externalId =
        chats.find((c) => c.id === selectedChat)?.externalId || selectedChat;
      await axios.post(
        `${BACKEND_URL}/api/send_message`,
        {
          to: externalId,
          message: "",
          attachments: [
            {
              mimeType: audioFile.mimeType,
              data: audioFile.data,
              filename: audioFile.filename,
            },
          ],
        },
        { headers }
      );
      showAlert("success", "Audio enviado");
    } catch {
      showAlert("error", "Error al enviar el audio");
    }
  };

  const handleBackClick = () => {
    navigate("/dashboard");
  };

  const AttachmentMenu = () => (
    <div className="absolute bottom-16 left-0 bg-gray-200 rounded-lg shadow-lg p-2 z-50">
      <div className="flex flex-col space-y-2">
        <button
          onClick={() => {
            fileInputRef.current.accept = "image/*";
            fileInputRef.current.click();
          }}
          className="flex items-center space-x-2 p-2 hover:bg-gray-300 rounded-lg"
        >
          <FaImage className="text-purple-600" />
          <span>Imágenes</span>
        </button>
        <button
          onClick={() => {
            fileInputRef.current.accept = "video/*";
            fileInputRef.current.click();
          }}
          className="flex items-center space-x-2 p-2 hover:bg-gray-300 rounded-lg"
        >
          <FaVideo className="text-purple-700" />
          <span>Videos</span>
        </button>
        <button
          onClick={() => {
            fileInputRef.current.accept = "audio/*";
            fileInputRef.current.click();
          }}
          className="flex items-center space-x-2 p-2 hover:bg-gray-300 rounded-lg"
        >
          <FaMicrophone className="text-purple-700" />
          <span>Audios</span>
        </button>
        <button
          onClick={() => {
            fileInputRef.current.accept = "*";
            fileInputRef.current.click();
          }}
          className="flex items-center space-x-2 p-2 hover:bg-gray-300 rounded-lg"
        >
          <FaFile className="text-purple-600" />
          <span>Documentos</span>
        </button>
      </div>
    </div>
  );

  const handleAudioRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    } else {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: true,
          });
          mediaRecorderRef.current = new MediaRecorder(stream);
          audioChunksRef.current = [];
          mediaRecorderRef.current.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              audioChunksRef.current.push(e.data);
            }
          };
          mediaRecorderRef.current.onstop = () => {
            const audioBlob = new Blob(audioChunksRef.current, {
              type: "audio/webm",
            });
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64Audio = reader.result.split(",")[1];
              const audioFile = {
                mimeType: "audio/webm",
                data: base64Audio,
                filename: `audio_${Date.now()}.webm`,
              };
              handleSendAudioMessage(audioFile);
            };
            reader.readAsDataURL(audioBlob);
            stream.getTracks().forEach((track) => track.stop());
          };
          mediaRecorderRef.current.start();
          setIsRecording(true);
        } catch {
          showAlert("error", "No se pudo acceder al micrófono");
        }
      } else {
        showAlert("error", "Tu navegador no soporta grabación de audio");
      }
    }
  };

  const CustomAudioPlayer = ({ src }) => {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);

    const togglePlayPause = () => {
      if (isPlaying) audioRef.current.pause();
      else audioRef.current.play();
    };

    useEffect(() => {
      const audio = audioRef.current;
      const handlePlay = () => setIsPlaying(true);
      const handlePause = () => setIsPlaying(false);
      const handleTimeUpdate = () => {
        if (!audio) return;
        const prog = (audio.currentTime / audio.duration) * 100;
        setProgress(prog || 0);
      };
      const handleEnded = () => {
        setIsPlaying(false);
        setProgress(0);
      };

      if (audio) {
        audio.addEventListener("play", handlePlay);
        audio.addEventListener("pause", handlePause);
        audio.addEventListener("timeupdate", handleTimeUpdate);
        audio.addEventListener("ended", handleEnded);
      }
      return () => {
        if (!audio) return;
        audio.removeEventListener("play", handlePlay);
        audio.removeEventListener("pause", handlePause);
        audio.removeEventListener("timeupdate", handleTimeUpdate);
        audio.removeEventListener("ended", handleEnded);
      };
    }, []);

    return (
      <div className="flex items-center space-x-4 w-full">
        <button
          onClick={togglePlayPause}
          className="p-2 bg-purple-600 hover:bg-purple-700 rounded-full text-white transition-colors duration-200"
        >
          {isPlaying ? <FaPause /> : <FaPlay />}
        </button>
        <div className="flex-1 h-2 bg-gray-300 rounded-full overflow-hidden">
          <div
            className="h-full bg-purple-600 transition-width duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
        <audio ref={audioRef} src={src} preload="auto" />
      </div>
    );
  };

  const Sticker = ({ src }) => (
    <img src={src} alt="Sticker" className="w-24 h-24 object-cover rounded-lg" />
  );

  const togglePopup = () => {
    setIsPopupOpen(!isPopupOpen);
    setIsPlusHovered(false);
    setSelectedBox(null);
  };

  const handleBoxClick = (box) => {
    if ([0, 1].includes(box.id)) {
      if (box.id === 0) {
        const token = localStorage.getItem("token");
        if (!token) {
          showAlert("error", "No tienes token en localStorage. Inicia sesión primero.");
          return;
        }
        socket.emit("request-qr", { token });
      } else {
        setSelectedBox(box);
      }
    }
  };

  const handleInstall = (app) => {
    if (!isAppInstalled(app.id)) {
      setInstalledApps((prev) => [...prev, app]);
    }
    setSelectedBox(null);
    setActiveTab("installed");
    showAlert("success", `Aplicación "${app.title}" instalada`);
  };

  function isAppInstalled(appId) {
    return installedApps.some((app) => app.id === appId);
  }

  const handleMainAppClick = (app) => {
    if (isAppInstalled(app.id)) {
      if (app.id === 0) {
        const token = localStorage.getItem("token");
        if (!token) {
          showAlert("error", "No tienes token en localStorage");
          return;
        }
        socket.emit("request-qr", { token });
        setShowVideoTutorial(true);
      } else if (app.id === 1) {
        showAlert("info", "Abriendo Navegador Web (próximamente)...");
      }
    }
  };

  const handleInstalledAppClick = (app) => {
    if (app.id === 0) {
      const token = localStorage.getItem("token");
      if (!token) {
        showAlert("error", "No tienes token en localStorage. Inicia sesión primero.");
        return;
      }
      socket.emit("request-qr", { token });
      setShowVideoTutorial(true);
    } else if (app.id === 1) {
      showAlert("info", "Abriendo Navegador Web (próximamente)...");
    }
  };

  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const openImageModal = (src) => setSelectedImage(src);
  const closeImageModal = () => setSelectedImage(null);

  const openVideoModal = (src) => setSelectedVideo(src);
  const closeVideoModal = () => setSelectedVideo(null);

  const handleSelectPersonalidades = async (selectedIds) => {
    if (!selectedIds.length) {
      showAlert("error", "Selecciona al menos una personalidad");
      return;
    }
    setSelectedPersonalidadIds(selectedIds);
    setShowPersonalityModal(false);
    showAlert("success", "¡Personalidad asignada!");
    const convId = parseInt(selectedChat, 10);
    if (selectedChat && !isNaN(convId)) {
      try {
        const headers = { ...getAuthHeaders() };
        await axios.post(
          `${BACKEND_URL}/api/set_conversation_personality`,
          {
            conversationId: convId,
            personalityId: selectedIds[0],
          },
          { headers }
        );
      } catch (error) {
        console.error("Error asignando personalidad:", error.message);
      }
    }
  };

  const SelectPersonalityModal = ({
    personalidades,
    selectedPersonalidadIds,
    handleSelectPersonalidades,
    setShowPersonalityModal,
  }) => {
    const [selectedIds, setSelectedIds] = useState(selectedPersonalidadIds || []);
    const toggleSelection = (id) => {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
      );
    };
    return (
      <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-100 rounded-xl p-6 sm:p-8 w-full max-w-4xl shadow-2xl relative">
          <button
            onClick={() => setShowPersonalityModal(false)}
            className="absolute top-4 right-4 text-purple-600 hover:text-purple-500 transition-colors"
          >
            <FaTimes className="w-6 h-6" />
          </button>
          <h2 className="text-2xl sm:text-3xl font-bold text-purple-700 mb-6 text-center">
            Selecciona la personalidad
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-h-80 overflow-y-auto">
            {personalidades.map((p) => (
              <div
                key={p.id}
                className={`bg-gray-300 p-4 rounded-xl flex flex-col items-center text-center relative cursor-pointer ${
                  selectedIds.includes(p.id) ? "border-2 border-purple-500" : ""
                }`}
                onClick={() => toggleSelection(p.id)}
              >
                <div className="mb-3">
                  <img
                    src={CATEGORY_IMAGES[p.category] || CATEGORY_IMAGES.default}
                    alt={p.nombre}
                    className="w-12 h-12 object-cover rounded-full"
                  />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {p.nombre}
                </h3>
                <p className="text-sm text-gray-700 mb-4">
                  {p.instrucciones?.substring(0, 60)}...
                </p>
                {selectedIds.includes(p.id) && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1">
                    <FaCheck className="w-4 h-4" />
                  </div>
                )}
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPersonalidades([p.id]);
                    }}
                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors duration-200"
                  >
                    Seleccionar
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end space-x-4 mt-6">
            <button
              onClick={() => setShowPersonalityModal(false)}
              className="px-5 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-md"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    );
  };

  async function updateContactPreferences(contactExternalId, changes) {
    try {
      const headers = { ...getAuthHeaders() };
      await axios.post(
        `${BACKEND_URL}/api/update_contact_preferences`,
        { contactId: contactExternalId, ...changes },
        { headers }
      );
      showAlert("info", "Preferencias actualizadas");
    } catch {
      showAlert("error", "Error actualizando preferencias");
    }
  }

  function openContactPersonalityModal(contactId) {
    setContactIdForPersonality(contactId);
    setShowContactMenuFor(null);
    setShowContactPersonalityModal(true);
  }

  async function handleSelectContactPersonality(personalityId) {
    if (!contactIdForPersonality) return;
    try {
      const headers = { ...getAuthHeaders() };
      await axios.post(
        `${BACKEND_URL}/api/set_contact_personality`,
        { contactId: contactIdForPersonality, personalityId },
        { headers }
      );
      showAlert("success", "Personalidad asignada al contacto");
      setShowContactPersonalityModal(false);
      setContactIdForPersonality(null);
    } catch {
      showAlert("error", "Error asignando personalidad al contacto");
    }
  }

  const SelectContactPersonalityModal = ({
    personalidades,
    setShowContactPersonalityModal,
    onSelectPersonality,
  }) => {
    const [selectedId, setSelectedId] = useState(null);
    return (
      <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
        <div className="bg-gray-100 rounded-xl p-6 sm:p-8 w-full max-w-4xl shadow-2xl relative">
          <button
            onClick={() => setShowContactPersonalityModal(false)}
            className="absolute top-4 right-4 text-purple-600 hover:text-purple-500 transition-colors"
          >
            <FaTimes className="w-6 h-6" />
          </button>
          <h2 className="text-2xl sm:text-3xl font-bold text-purple-700 mb-6 text-center">
            Asignar Personalidad al Contacto
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-h-80 overflow-y-auto">
            {personalidades.map((p) => (
              <div
                key={p.id}
                className={`bg-gray-300 p-4 rounded-xl flex flex-col items-center text-center relative cursor-pointer ${
                  selectedId === p.id ? "border-2 border-purple-500" : ""
                }`}
                onClick={() => setSelectedId(p.id)}
              >
                <div className="text-purple-700 mb-3">
                  <FaUserCog className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {p.nombre}
                </h3>
                <p className="text-sm text-gray-700 mb-4">
                  {p.instrucciones?.substring(0, 60)}...
                </p>
                {selectedId === p.id && (
                  <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1">
                    <FaCheck className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-end space-x-4 mt-6">
            <button
              onClick={() => setShowContactPersonalityModal(false)}
              className="px-5 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-md"
            >
              Cerrar
            </button>
            <button
              onClick={() => {
                if (selectedId) {
                  onSelectPersonality(selectedId);
                } else {
                  showAlert("error", "Selecciona una personalidad");
                }
              }}
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md"
            >
              Asignar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Sidebar de chats con un toggle para activar IA global (opción que no requiere entrar al chat)
  const PersonalitySidebar = () => (
    <div className="w-full md:w-1/4 border-r border-gray-300 flex flex-col bg-gray-100 bg-opacity-50 h-screen">
      {/* Header */}
      <div className="sticky top-0 z-10">
        <div className="p-4 border-b border-gray-300 bg-gradient-to-r from-purple-100 to-purple-50 flex items-center gap-2 shadow-sm">
          <button
            onClick={handleBackClick}
            className="p-2 bg-white text-gray-800 border border-gray-200 rounded-[5px] hover:bg-gray-50 transition-all duration-300 shadow-sm"
            aria-label="Volver"
          >
            <FaArrowLeft className="text-purple-700 text-xl" />
          </button>
          <h1 className="text-2xl font-bold text-purple-700 tracking-wide ml-2">
            Mensajes
          </h1>
        </div>
        {/* Toggle global IA */}
        <div className="p-4 border-b border-gray-300 bg-gray-100 flex justify-between items-center">
          <span className="font-semibold text-gray-800">IA Global:</span>
          <button
            onClick={aiEnabled ? deactivateGlobalAI : activateGlobalAI}
            className={`px-3 py-1 rounded ${
              aiEnabled ? "bg-green-500 text-white" : "bg-gray-300 text-gray-800"
            } transition-colors`}
          >
            {aiEnabled ? "Activada" : "Desactivada"}
          </button>
        </div>
        <div className="p-4 border-b border-gray-300 bg-gray-100">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-200 rounded-lg py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-purple-600 text-gray-800 placeholder-gray-500"
            />
            <BsSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
          </div>
        </div>
      </div>
      {/* Lista de chats */}
      <div className="flex-1 overflow-y-auto">
        {(() => {
          const filtered = chats
            .filter((chat) => {
              const matchName = chat.name
                ?.toLowerCase()
                .includes(searchQuery.toLowerCase());
              const matchMessage =
                chat.lastMessage &&
                chat.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
              return matchName || matchMessage;
            })
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

          if (filtered.length === 0) {
            return (
              <div className="flex items-center justify-center h-full text-gray-500">
                No hay mensajes nuevos.
              </div>
            );
          }

          return filtered.map((chat) => {
            const photoVal = typeof chat.photo === "string" ? chat.photo : "";
            const showAsIs =
              photoVal &&
              (safeStartsWith(photoVal, "http") ||
                safeStartsWith(photoVal, "data:"));

            return (
              <div
                key={chat.id}
                onClick={() => handleChatSelection(chat.id)}
                className={`flex items-center p-4 hover:bg-gray-200 cursor-pointer transition-all duration-200 ${
                  selectedChat === chat.id
                    ? "bg-gray-200 border-l-4 border-purple-600"
                    : ""
                } relative`}
              >
                <div className="relative">
                  {photoVal ? (
                    <img
                      src={showAsIs ? photoVal : `https://${photoVal}`}
                      alt={chat.name}
                      className={`w-12 h-12 rounded-full object-cover ring-2 ${getPersonalityStyle()}`}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/default-profile.png";
                      }}
                    />
                  ) : (
                    <div
                      className={`w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center ring-2 ${getPersonalityStyle()}`}
                    >
                      {chat.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="ml-4 flex-1">
                  <div className="flex justify-between items-center">
                    <h2 className="font-semibold text-purple-700">{chat.name}</h2>
                    <span className="text-xs text-gray-500">
                      {chat.timestamp
                        ? new Date(chat.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate max-w-full">
                    {chat.lastMessage === "Sticker" && (
                      <FaStickerMule className="inline-block mr-1" />
                    )}
                    {chat.lastMessage &&
                    chat.lastMessage.length > 12 &&
                    chat.lastMessage !== "Sticker"
                      ? `${chat.lastMessage.substring(0, 12)}...`
                      : chat.lastMessage}
                  </p>
                </div>
                <div className="ml-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowContactMenuFor(
                        showContactMenuFor === chat.id ? null : chat.id
                      );
                    }}
                    className="p-2 hover:bg-gray-200 rounded-full transition-colors duration-200"
                  >
                    <BsThreeDotsVertical className="text-gray-500 hover:text-purple-700" />
                  </button>
                  {showContactMenuFor === chat.id && (
                    <div
                      className="absolute right-4 top-12 bg-white border border-gray-300 shadow-lg rounded-md z-[9999999] w-48"
                    >
                      <button
                        onClick={() => {
                          updateContactPreferences(chat.externalId, {
                            is_blocked: true,
                          });
                          setShowContactMenuFor(null);
                        }}
                        className="px-4 py-2 hover:bg-gray-100 w-full text-left"
                      >
                        Excluir (Bloquear)
                      </button>
                      <button
                        onClick={() => {
                          updateContactPreferences(chat.externalId, {
                            is_silenced: true,
                          });
                          setShowContactMenuFor(null);
                        }}
                        className="px-4 py-2 hover:bg-gray-100 w-full text-left"
                      >
                        Silenciar
                      </button>
                      <button
                        onClick={() => {
                          updateContactPreferences(chat.externalId, {
                            is_favorite: true,
                          });
                          setShowContactMenuFor(null);
                        }}
                        className="px-4 py-2 hover:bg-gray-100 w-full text-left"
                      >
                        Añadir a Favoritos
                      </button>
                      <button
                        onClick={() => {
                          openContactPersonalityModal(chat.externalId);
                        }}
                        className="px-4 py-2 hover:bg-gray-100 w-full text-left"
                      >
                        Asignar Personalidad
                      </button>
                      <button
                        onClick={async () => {
                          await handleDeleteConversation(chat.id);
                          setShowContactMenuFor(null);
                        }}
                        className="px-4 py-2 hover:bg-gray-100 w-full text-left"
                      >
                        Eliminar Chat
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          });
        })()}
      </div>
      {/* Barra de apps (Desktop) */}
      <div className="hidden md:block sticky bottom-0 bg-gray-100 bg-opacity-50">
        <div className="border-t border-gray-300"></div>
        <div className="p-4">
          <div className="flex gap-4 justify-center">
            {installedApps.map((app) => (
              <button
                key={app.id}
                className="w-[50px] h-[50px] rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-[rgba(0,0,0,0.2)] backdrop-blur-lg bg-opacity-80"
                style={{ backgroundColor: app.color, backdropFilter: "blur(10px)" }}
                onClick={() => handleMainAppClick(app)}
              >
                <app.icon className="text-white text-2xl" />
              </button>
            ))}
            <button
              className={`w-[50px] h-[50px] rounded-2xl flex items-center justify-center transition-all duration-300 border-2 border-purple-700 ${isPlusHovered ? "scale-110" : "scale-100"} hover:shadow-xl hover:shadow-[rgba(0,0,0,0.2)] backdrop-blur-lg bg-opacity-50`}
              onMouseEnter={() => setIsPlusHovered(true)}
              onMouseLeave={() => setIsPlusHovered(false)}
              onClick={togglePopup}
            >
              <FaPlus className="text-purple-700 text-2xl" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // Panel de conversación
  return (
    <div className="flex flex-col md:flex-row h-screen bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800">
      {/* Sidebar de chats */}
      {!isMobileView || (isMobileView && showChatList) ? <PersonalitySidebar /> : null}

      {/* Panel de conversación */}
      {(!isMobileView || (isMobileView && !showChatList)) && (
        <div className="flex-1 flex flex-col bg-gray-100 bg-opacity-30 min-h-0">
          {/* Encabezado */}
          <div
            className={`p-4 border-b border-gray-300 flex justify-between items-center bg-gradient-to-r from-purple-100 to-purple-50 shadow-sm sticky top-0 z-10`}
          >
            <div className="flex items-center">
              {isMobileView && (
                <button
                  onClick={() => setShowChatList(true)}
                  className="mr-3 p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-200 transition-all"
                >
                  <FaArrowLeft className="text-purple-700 text-xl" />
                </button>
              )}
              {selectedChat && (
                <>
                  {(() => {
                    const sc = chats.find((c) => c.id === selectedChat);
                    if (!sc) return null;
                    const photoVal = typeof sc.photo === "string" ? sc.photo : "";
                    const showAsIs =
                      photoVal &&
                      (safeStartsWith(photoVal, "http") ||
                        safeStartsWith(photoVal, "data:"));
                    return photoVal ? (
                      <img
                        src={showAsIs ? photoVal : `https://${photoVal}`}
                        alt={sc.name}
                        className={`w-10 h-10 rounded-full object-cover ring-2 ${getPersonalityStyle()}`}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "/default-profile.png";
                        }}
                      />
                    ) : (
                      <div className={`w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center ring-2 ${getPersonalityStyle()}`}>
                        {sc.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                    );
                  })()}
                  <h2 className="ml-3 font-semibold text-purple-700">
                    {chats.find((c) => c.id === selectedChat)?.name}
                  </h2>
                  {selectedPersonalidadIds.length > 0 && (
                    <div className="ml-2 flex flex-wrap gap-2">
                      {personalidades
                        .filter((p) => selectedPersonalidadIds.includes(p.id))
                        .map((p) => (
                          <span key={p.id} className="px-2 py-1 bg-purple-700 text-white text-xs rounded-full">
                            {p.nombre}
                          </span>
                        ))}
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowPersonalityModal(true)}
                className={`rounded-[10px] focus:outline-none focus:ring-2 focus:ring-gray-300 transition flex items-center justify-center ${isMobileView ? "w-10 h-10" : "px-4 py-2"} border-2 border-gray-300 ${selectedPersonalidadIds.length > 0 ? "bg-purple-100 text-purple-600" : "bg-white text-gray-700 hover:bg-gray-50"}`}
              >
                <Icon icon="ri:user-5-fill" width="24" height="24" className={isMobileView ? "" : "mr-1"} />
                {!isMobileView && (
                  <span className="text-sm">
                    {selectedPersonalidadIds.length > 0
                      ? personalidades
                          .filter((p) => selectedPersonalidadIds.includes(p.id))
                          .map((p) => p.nombre)
                          .join(", ")
                      : "Personalidad"}
                  </span>
                )}
              </button>
              <button
                onClick={aiEnabled ? deactivateGlobalAI : activateGlobalAI}
                className={`rounded-[10px] focus:outline-none focus:ring-2 focus:ring-gray-300 transition flex items-center justify-center ${isMobileView ? "w-10 h-10" : "px-4 py-2"} border-2 border-gray-300 ${aiEnabled ? "bg-purple-100 text-purple-600" : "bg-white text-gray-700 hover:bg-gray-50"}`}
              >
                <Icon icon="material-symbols:robot" width="24" height="24" className={isMobileView ? "" : "mr-1"} />
                {!isMobileView && (
                  <span className="text-sm">
                    IA {aiEnabled ? "Activada" : "Desactivada"}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Contenedor de mensajes */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-4 relative min-h-0 z-0"
            style={{
              backgroundImage:
                "linear-gradient(0deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px)," +
                "linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px)",
              backgroundSize: "20px 20px",
              backgroundPosition: "center center",
              paddingBottom: "80px",
            }}
          >
            {!selectedChat ? (
              <div className="flex flex-col gap-4 items-center justify-center h-full text-gray-500">
                {initialLoaded ? (
                  <p>Selecciona un chat para comenzar a usar la aplicación</p>
                ) : (
                  <Loader />
                )}
              </div>
            ) : isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader />
              </div>
            ) : chatMessages[selectedChat]?.length > 0 ? (
              chatMessages[selectedChat].map((msg) => {
                const photoVal = typeof msg.photo === "string" ? msg.photo : "";
                const showAsIs =
                  photoVal &&
                  (safeStartsWith(photoVal, "http") ||
                    safeStartsWith(photoVal, "data:"));
                return (
                  <div key={msg.id} className={`flex ${msg.isSender ? "justify-end" : "justify-start"} relative z-10`}>
                    {!msg.isSender && !msg.isAI && (
                      <>
                        {photoVal ? (
                          <img
                            src={showAsIs ? photoVal : `https://${photoVal}`}
                            alt={msg.sender}
                            className="w-8 h-8 rounded-full object-cover mr-2"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "/default-profile.png";
                            }}
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center mr-2">
                            <span className="text-sm text-gray-800">
                              {msg.sender?.charAt(0).toUpperCase() || "U"}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                    <div
                      className={`max-w-[85%] rounded-lg p-3 ${
                        msg.isSender
                          ? "bg-purple-600 bg-opacity-90 text-white"
                          : msg.isAI
                          ? "bg-purple-700 bg-opacity-90 text-white"
                          : "bg-gray-200 bg-opacity-90 text-gray-800"
                      } relative shadow-lg`}
                    >
                      {msg.isAI && (
                        <span className="absolute top-0 left-0 -mt-3 -ml-2 bg-purple-700 text-xs text-white px-2 py-1 rounded-tr-lg rounded-bl-lg">
                          IA
                        </span>
                      )}
                      {msg.content && <p className="mb-2">{msg.content}</p>}
                      {msg.isSticker && msg.sticker && (
                        <Sticker src={msg.sticker} />
                      )}
                      {msg.attachments?.length > 0 && (
                        <div className="space-y-2 mb-2">
                          {msg.attachments.map((att, i) => {
                            const mime =
                              typeof att.mimeType === "string" ? att.mimeType : "";
                            if (mime.startsWith("image")) {
                              return (
                                <div key={i} className="relative">
                                  <img
                                    src={`data:${mime};base64,${att.data}`}
                                    alt="attachment"
                                    className="rounded-lg max-h-40 w-auto cursor-pointer"
                                    onClick={() =>
                                      openImageModal(`data:${mime};base64,${att.data}`)
                                    }
                                    onError={(e) => {
                                      e.target.onerror = null;
                                      e.target.src = "/default-image.png";
                                    }}
                                  />
                                </div>
                              );
                            } else if (mime.startsWith("video")) {
                              return (
                                <div key={i} className="relative">
                                  <video
                                    src={`data:${mime};base64,${att.data}`}
                                    controls
                                    className="rounded-lg max-h-40 w-auto cursor-pointer"
                                    onClick={() =>
                                      openVideoModal(`data:${mime};base64,${att.data}`)
                                    }
                                  />
                                </div>
                              );
                            } else if (mime.startsWith("audio")) {
                              return (
                                <CustomAudioPlayer
                                  key={i}
                                  src={`data:${mime};base64,${att.data}`}
                                />
                              );
                            } else {
                              return (
                                <div key={i} className="flex items-center space-x-2 bg-gray-300 p-2 rounded-lg">
                                  <FaFile />
                                  <a
                                    href={`data:${mime};base64,${att.data}`}
                                    download={att.filename}
                                    className="truncate text-purple-600 hover:underline"
                                  >
                                    {att.filename}
                                  </a>
                                </div>
                              );
                            }
                          })}
                        </div>
                      )}
                      <div className="flex items-center justify-end mt-1 space-x-1">
                        <span className="text-xs text-gray-200">{msg.timestamp}</span>
                        {msg.isSender && (
                          <BsCheck2All
                            className={`text-sm ${
                              msg.status === "ai" || msg.status === "sent"
                                ? "text-white"
                                : "text-gray-400"
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No hay mensajes en este chat.
              </div>
            )}
          </div>

          {/* Barra de entrada */}
          <div className="p-4 border-t border-gray-300 bg-gray-100 bg-opacity-50 backdrop-blur-lg sticky bottom-0 left-0 right-0 z-20">
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {attachments.map((attachment, i) => (
                  <div key={i} className="relative">
                    {["image", "video"].includes(attachment.type) && (
                      <div className="relative group">
                        <img
                          src={attachment.preview}
                          alt="preview"
                          className="h-20 w-20 object-cover rounded-lg"
                        />
                        <button
                          onClick={() => removeAttachment(i)}
                          className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MdClose className="text-white" />
                        </button>
                      </div>
                    )}
                    {attachment.type === "audio" && (
                      <div className="relative group bg-gray-300 p-2 rounded-lg flex items-center space-x-2">
                        <FaMicrophone />
                        <span className="truncate max-w-[100px]">{attachment.filename}</span>
                        <button
                          onClick={() => removeAttachment(i)}
                          className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MdClose className="text-white" />
                        </button>
                      </div>
                    )}
                    {!["image", "video", "audio"].includes(attachment.type) && (
                      <div className="relative group bg-gray-300 p-2 rounded-lg flex items-center space-x-2">
                        <FaFile />
                        <span className="truncate max-w-[100px]">{attachment.filename}</span>
                        <button
                          onClick={() => removeAttachment(i)}
                          className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MdClose className="text-white" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="relative">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Escribe un mensaje..."
                className="w-full bg-gray-200 rounded-full py-2 pl-12 pr-24 focus:outline-none focus:ring-2 focus:ring-purple-600 text-gray-800 placeholder-gray-500"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3">
                <button
                  onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
                  className="text-gray-500 hover:text-purple-600 focus:outline-none"
                >
                  <Icon icon="flowbite:paper-clip-outline" width="24" height="24" />
                </button>
              </div>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 space-x-2">
                <button
                  onClick={handleAudioRecording}
                  className={`text-gray-500 hover:text-purple-600 focus:outline-none ${
                    isRecording ? "bg-red-500 text-white p-2 rounded-full animate-pulse" : "p-2"
                  }`}
                >
                  {isRecording ? <FaStop className="text-xl" /> : <Icon icon="lucide:audio-lines" width="24" height="24" />}
                </button>
                <button
                  onClick={handleSendMessage}
                  className="bg-purple-600 hover:bg-purple-700 text-white rounded-full p-2 transition-colors focus:outline-none"
                >
                  <Icon icon="fluent:send-person-16-filled" width="16" height="16" />
                </button>
              </div>
            </div>
            {showAttachmentMenu && <AttachmentMenu />}
            <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple className="hidden" />
          </div>
        </div>
      )}

      {/* Barra inferior móvil */}
      {isMobileView && !selectedChat && (
        <div
          className={`md:hidden fixed bottom-0 left-0 right-0 flex justify-center items-center bg-gray-100 bg-opacity-90 backdrop-blur-md border-t border-gray-300 z-50 py-4`}
        >
          <div className="flex gap-4">
            {installedApps.map((app) => (
              <button
                key={app.id}
                className="w-[50px] h-[50px] rounded-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-[rgba(0,0,0,0.2)] backdrop-blur-lg bg-opacity-80"
                style={{ backgroundColor: app.color, backdropFilter: "blur(10px)" }}
                onClick={() => handleMainAppClick(app)}
              >
                <app.icon className="text-white text-2xl" />
              </button>
            ))}
            <button
              className={`w-[50px] h-[50px] rounded-2xl flex items-center justify-center transition-all duration-300 border-2 border-purple-700 ${isPlusHovered ? "scale-110" : "scale-100"} hover:shadow-xl hover:shadow-[rgba(0,0,0,0.2)] backdrop-blur-lg bg-opacity-50`}
              onMouseEnter={() => setIsPlusHovered(true)}
              onMouseLeave={() => setIsPlusHovered(false)}
              onClick={togglePopup}
            >
              <FaPlus className="text-purple-700 text-2xl" />
            </button>
          </div>
        </div>
      )}

      {/* Popup de apps */}
      {isPopupOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 backdrop-blur-sm">
          <div className="relative w-full h-full max-w-[95%] max-h-[95%] bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl overflow-hidden flex flex-col border border-gray-300 shadow-2xl">
            <div className="bg-white p-6 flex items-center justify-between border-b border-gray-300">
              <div className="flex-1 flex items-center justify-center relative mx-8">
                <div className="w-full max-w-2xl relative">
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-200 text-gray-800 px-6 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 pr-12 border border-gray-300"
                  />
                  <BsSearch className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500" />
                </div>
              </div>
              <button onClick={togglePopup} className="px-6 py-3 bg-gray-200 text-gray-800 rounded-xl hover:bg-gray-300 border border-gray-300">
                Cerrar
              </button>
            </div>
            <div className="p-8 text-gray-800 flex-1 flex flex-col items-center overflow-y-auto">
              <div className="flex items-center justify-center space-x-8 mb-8 w-full max-w-4xl">
                <button
                  className={`px-6 py-3 rounded-xl transition-all duration-200 ${
                    activeTab === "channel"
                      ? "bg-purple-600 text-white shadow-lg shadow-[rgba(126,34,206,0.2)]"
                      : "bg-gray-200 text-gray-600 border border-gray-300"
                  }`}
                  onClick={() => setActiveTab("channel")}
                >
                  Canal
                </button>
                <div className="flex items-center space-x-4">
                  <button
                    className={`px-6 py-3 rounded-xl transition-all duration-200 ${
                      activeTab === "installed"
                        ? "bg-purple-600 text-white shadow-lg shadow-[rgba(126,34,206,0.2)]"
                        : "bg-gray-200 text-gray-600 border border-gray-300"
                    }`}
                    onClick={() => setActiveTab("installed")}
                  >
                    Instalados
                  </button>
                  <div className="w-10 h-10 border-2 border-purple-600 rounded-xl flex items-center justify-center text-purple-600 font-bold bg-white">
                    {installedApps.length}
                  </div>
                </div>
              </div>
              <div className="mt-4 w-full max-w-4xl">
                {activeTab === "channel" ? (
                  selectedBox && [0, 1].includes(selectedBox.id) ? (
                    <div className="flex gap-8 bg-gray-200 p-8 rounded-2xl border border-gray-300">
                      <div className="flex-1">
                        <h2 className="text-3xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-purple-700">
                          {selectedBox.title}
                        </h2>
                        <p className="text-gray-600 mb-8 text-lg">{selectedBox.description}</p>
                        <button
                          className="px-8 py-4 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all duration-200 shadow-lg shadow-purple-600/20"
                          onClick={() => handleInstall(selectedBox)}
                        >
                          Instalar
                        </button>
                      </div>
                      <div className="flex-1 flex items-center justify-center">
                        <div className="w-40 h-40 rounded-2xl flex items-center justify-center shadow-2xl" style={{ backgroundColor: selectedBox.color }}>
                          <selectedBox.icon className="w-20 h-20 text-white" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center">
                      {installedApps
                        .filter((app) =>
                          app.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          app.description.toLowerCase().includes(searchQuery.toLowerCase())
                        )
                        .map((app) => (
                          <div
                            key={app.id}
                            className={`w-full max-w-[200px] flex flex-col gap-4 ${
                              [0, 1].includes(app.id) ? "cursor-pointer" : "opacity-50"
                            } relative group transition-all duration-300 hover:transform hover:scale-105`}
                            onClick={() => handleBoxClick(app)}
                          >
                            {isAppInstalled(app.id) && (
                              <div className="absolute -top-3 -right-3 bg-purple-600 text-white px-3 py-1 rounded-xl text-sm flex items-center gap-2 z-10 shadow-lg shadow-purple-600/20">
                                <FaCheck className="w-4 h-4" />
                                Instalado
                              </div>
                            )}
                            <div
                              className="w-full h-[200px] rounded-2xl overflow-hidden flex items-center justify-center group-hover:shadow-2xl transition-all duration-300 group-hover:shadow-[rgba(0,0,0,0.2)]"
                              style={{ backgroundColor: app.color }}
                            >
                              <app.icon className="w-20 h-20 text-white transform transition-transform duration-300 group-hover:scale-110" />
                            </div>
                            <div className="space-y-2">
                              <h3 className="text-xl font-semibold text-gray-800 truncate">
                                {app.title}
                              </h3>
                              <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                                {app.description}
                              </p>
                            </div>
                          </div>
                        ))}
                    </div>
                  )
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center">
                    {installedApps.map((app) => (
                      <div
                        key={app.id}
                        className="w-full max-w-[200px] flex flex-col gap-4 cursor-pointer group transition-all duration-300 hover:transform hover:scale-105"
                        onClick={() => handleInstalledAppClick(app)}
                      >
                        <div
                          className="w-full h-[200px] rounded-2xl overflow-hidden flex items-center justify-center hover:shadow-2xl transition-all duration-300 group-hover:shadow-[rgba(0,0,0,0.2)]"
                          style={{ backgroundColor: app.color }}
                        >
                          <app.icon className="w-20 h-20 text-white transform transition-transform duration-300 group-hover:scale-110" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-xl font-semibold text-gray-800 truncate">
                            {app.title}
                          </h3>
                          <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                            {app.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para personalidad de chat */}
      {showPersonalityModal && (
        <SelectPersonalityModal
          personalidades={personalidades}
          selectedPersonalidadIds={selectedPersonalidadIds}
          handleSelectPersonalidades={handleSelectPersonalidades}
          setShowPersonalityModal={setShowPersonalityModal}
        />
      )}

      {/* Modal para personalidad de contacto */}
      {showContactPersonalityModal && (
        <SelectContactPersonalityModal
          personalidades={personalidades}
          setShowContactPersonalityModal={setShowContactPersonalityModal}
          onSelectPersonality={handleSelectContactPersonality}
        />
      )}

      {/* Modales de imagen y video */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 backdrop-blur-sm">
          <div className="relative bg-white rounded-lg overflow-hidden">
            <button
              onClick={closeImageModal}
              className="absolute top-2 right-2 text-gray-800 text-2xl hover:text-gray-500"
            >
              <FaTimes />
            </button>
            <img
              src={selectedImage}
              alt="Vista previa"
              className="max-w-full max-h-screen object-contain"
            />
          </div>
        </div>
      )}

      {selectedVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70 backdrop-blur-sm">
          <div className="relative bg-white rounded-lg overflow-hidden">
            <button
              onClick={closeVideoModal}
              className="absolute top-2 right-2 text-gray-800 text-2xl hover:text-gray-500"
            >
              <FaTimes />
            </button>
            <video src={selectedVideo} controls className="max-w-full max-h-screen" />
          </div>
        </div>
      )}

      {/* VideoTutorial con el QR */}
      <VideoPlayer
        isOpen={showVideoTutorial}
        onClose={() => setShowVideoTutorial(false)}
        qrCode={qrCode}
        requestNewQR={() => {
          const token = localStorage.getItem("token");
          if (!token) {
            showAlert("error", "No tienes token en localStorage");
            return;
          }
          socket.emit("request-qr", { token });
        }}
      />

      {/* Alerta de vinculación exitosa */}
      {showLinkedSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-xl text-center relative w-80 shadow-xl">
            <button
              onClick={() => setShowLinkedSuccess(false)}
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <FaTimes className="text-xl" />
            </button>
            <img src="/img/Qr.svg" alt="Vinculación exitosa" className="mx-auto mb-4 w-24 h-auto" />
            <h2 className="text-xl font-bold text-green-600 mb-3">
              ¡WhatsApp vinculado con éxito!
            </h2>
            <p className="text-sm text-gray-700">
              Para volver a vincular, primero cierra sesión y solicita un nuevo QR.
            </p>
            <button
              onClick={() => setShowLinkedSuccess(false)}
              className="mt-6 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Modal de "WhatsApp desconectado" */}
      {showWhatsAppClosed && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-xl text-center relative w-80 shadow-xl">
            <button
              onClick={() => setShowWhatsAppClosed(false)}
              className="absolute top-3 right-3 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <FaTimes className="text-xl" />
            </button>
            <img src="/img/disconnected.svg" alt="Sesión cerrada" className="mx-auto mb-4 w-24 h-auto" />
            <h2 className="text-xl font-bold text-red-600 mb-3">
              ¡WhatsApp desconectado!
            </h2>
            <p className="text-sm text-gray-700">
              Para volver a vincular, solicita un nuevo QR.
            </p>
            <button
              onClick={() => setShowWhatsAppClosed(false)}
              className="mt-6 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* Contenedor de alertas */}
      <div className="fixed inset-0 z-[99999] flex items-center justify-center pointer-events-none p-4">
        <TransitionGroup className="space-y-4">
          {alerts.map((alert) => (
            <CSSTransition key={alert.id} timeout={300} classNames="alert">
              <div className="pointer-events-auto">
                <div
                  className={`
                    w-[300px] bg-white text-gray-800 rounded-xl shadow-2xl p-6 flex flex-col items-center justify-center gap-2 relative transform transition-all
                    ${
                      alert.type === "success"
                        ? "border-l-4 border-green-500"
                        : alert.type === "error"
                        ? "border-l-4 border-red-500"
                        : "border-l-4 border-purple-500"
                    }
                  `}
                >
                  <button onClick={() => removeAlert(alert.id)} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600">
                    <FaTimes />
                  </button>
                  {alert.type === "success" && (
                    <Icon icon="material-symbols:check-circle" width="36" className="text-green-500" />
                  )}
                  {alert.type === "error" && (
                    <Icon icon="material-symbols:dangerous" width="36" className="text-red-500" />
                  )}
                  {alert.type !== "success" && alert.type !== "error" && (
                    <Icon icon="fluent:send-person-16-filled" width="36" className="text-purple-600" />
                  )}
                  <h2 className="font-bold text-lg mt-2 text-center">{alert.message}</h2>
                </div>
              </div>
            </CSSTransition>
          ))}
        </TransitionGroup>
      </div>
    </div>
  );
};

export default ChatInterface;
