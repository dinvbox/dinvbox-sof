import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  FaPlay,
  FaPause,
  FaSearch,
  FaChevronDown,
  FaFileAudio,
  FaFileImage,
  FaEllipsisV,
} from "react-icons/fa";

// Hook de debounce para evitar actualizaciones excesivas en la búsqueda
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

/**
 * Componente Dropdown genérico para los filtros (Avatares, Idioma, Acento, Emoción).
 * Muestra un botón que, al hacer click, abre un pop-up con opciones.
 */
const FilterDropdown = ({ label, options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Cierra el pop-up si hacemos clic fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 border-2 border-gray-200 bg-white rounded-lg hover:bg-purple-50 transition-colors flex items-center gap-2"
      >
        {label}
        <FaChevronDown className="text-sm" />
      </button>
      {isOpen && (
        <div className="absolute left-0 mt-2 w-44 bg-white border-2 border-gray-200 rounded-lg py-1 z-10">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                value === opt.value ? "bg-gray-100 font-semibold" : ""
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const AIVoicePlatform = () => {
  // Control del modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // Filtros globales
  const [searchQuery, setSearchQuery] = useState("");
  const [filterAvatar, setFilterAvatar] = useState("");
  const [filterLanguage, setFilterLanguage] = useState("");
  const [filterAccent, setFilterAccent] = useState("");
  const [filterEmotion, setFilterEmotion] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Estados para la subida de archivos en el modal
  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState("");
  const [imageUploading, setImageUploading] = useState(false);

  const [audioFile, setAudioFile] = useState(null);
  const [audioError, setAudioError] = useState("");
  const [audioUploading, setAudioUploading] = useState(false);

  // Datos controlados del modal
  const [modalVoiceName, setModalVoiceName] = useState("");
  const [modalPersonality, setModalPersonality] = useState("");

  // Estado para "Mis Voces"
  const [myVoices, setMyVoices] = useState([
    {
      id: 1,
      name: "Emma",
      emotion: "Natural",
      language: "Español",
      accent: "Latino Neutro",
      description:
        "Voz suave y cercana, ideal para contenido amistoso y narraciones.",
      tags: ["Multi-emotion", "Uniclick"],
      avatar: "https://randomuser.me/api/portraits/women/44.jpg",
      profileImage: null,
      audioUrl: null,
      isNew: false,
    },
    {
      id: 2,
      name: "James",
      emotion: "Happy",
      language: "Inglés",
      accent: "Americano",
      description:
        "Tono alegre y juvenil, perfecto para anuncios publicitarios y tutoriales.",
      tags: ["Multilingual", "Uniclick"],
      avatar: "https://randomuser.me/api/portraits/men/22.jpg",
      profileImage: null,
      audioUrl: null,
      isNew: false,
    },
  ]);

  // Datos de la "Biblioteca de Voces"
  const featuredVoices = [
    {
      id: 1,
      name: "Victoria",
      tags: ["Destacada", "Uniclick", "Multi-emotion"],
      emotion: "Natural",
      language: "Inglés",
      accent: "Neutro",
      description: "Clonación ideal para podcast y presentaciones corporativas.",
      avatar: "https://randomuser.me/api/portraits/women/32.jpg",
      audioUrl: null,
    },
    {
      id: 2,
      name: "Antonio",
      tags: ["Destacada", "Multilingual", "Uniclick"],
      emotion: "Energetic",
      language: "Español",
      accent: "Castellano",
      description:
        "Perfecta para proyectos dinámicos y entusiastas, como cursos o ventas.",
      avatar: "https://randomuser.me/api/portraits/men/39.jpg",
      audioUrl: null,
    },
    {
      id: 3,
      name: "Alejandro",
      tags: ["Destacada", "Uniclick", "Professional"],
      emotion: "Professional",
      language: "Inglés",
      accent: "Británico",
      description: "Recomendada para entrenamiento en línea y contenido formal.",
      avatar: "https://randomuser.me/api/portraits/men/45.jpg",
      audioUrl: null,
    },
    {
      id: 4,
      name: "María",
      tags: ["Destacada", "Multilingual", "Happy"],
      emotion: "Happy",
      language: "Español",
      accent: "Latino Neutro",
      description: "Buen balance entre entusiasmo y cercanía, ideal para e-learning.",
      avatar: "https://randomuser.me/api/portraits/women/60.jpg",
      audioUrl: null,
    },
    {
      id: 5,
      name: "Sofía",
      tags: ["Destacada", "Uniclick", "Energetic"],
      emotion: "Energetic",
      language: "Inglés",
      accent: "Neutro",
      description: "Gran elección para campañas publicitarias y contenido rápido.",
      avatar: "https://randomuser.me/api/portraits/women/81.jpg",
      audioUrl: null,
    },
  ];

  // Estados para reproducción de audio y dropdown de acciones
  const [playingStates, setPlayingStates] = useState({});
  const [showDropdown, setShowDropdown] = useState(null);

  // Aplicamos debounce al término de búsqueda
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Filtrado de voces (Biblioteca)
  const filteredFeaturedVoices = useMemo(() => {
    return featuredVoices.filter((voice) => {
      const query = debouncedSearchQuery.toLowerCase();
      const nameMatches = voice.name.toLowerCase().includes(query);
      const descMatches = voice.description.toLowerCase().includes(query);

      const avatarMatches = filterAvatar === "" || voice.avatar === filterAvatar;
      const languageMatches =
        filterLanguage === "" || voice.language === filterLanguage;
      const accentMatches = filterAccent === "" || voice.accent === filterAccent;
      const emotionMatches =
        filterEmotion === "" || voice.emotion === filterEmotion;

      return (
        (nameMatches || descMatches) &&
        avatarMatches &&
        languageMatches &&
        accentMatches &&
        emotionMatches
      );
    });
  }, [
    debouncedSearchQuery,
    filterAvatar,
    filterLanguage,
    filterAccent,
    filterEmotion,
    featuredVoices,
  ]);

  // Efecto para la animación del modal (fade/slide)
  useEffect(() => {
    if (isModalOpen) {
      setTimeout(() => setModalVisible(true), 10);
    } else {
      setModalVisible(false);
    }
  }, [isModalOpen]);

  // Manejadores de búsqueda y filtros
  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 500);
  };

  // Validación y subida de imagen (o GIF)
  const handleImageDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const validTypes = ["image/jpeg", "image/png", "image/gif", "image/svg+xml"];
      if (!validTypes.includes(file.type)) {
        setImageError("Formato de imagen no soportado. Formatos: JPG, PNG, GIF, SVG.");
        setImageFile(null);
      } else {
        setImageError("");
        setImageUploading(true);
        setTimeout(() => {
          setImageUploading(false);
          setImageFile(file);
        }, 2000);
      }
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = ["image/jpeg", "image/png", "image/gif", "image/svg+xml"];
      if (!validTypes.includes(file.type)) {
        setImageError("Formato de imagen no soportado. Formatos: JPG, PNG, GIF, SVG.");
        setImageFile(null);
      } else {
        setImageError("");
        setImageUploading(true);
        setTimeout(() => {
          setImageUploading(false);
          setImageFile(file);
        }, 2000);
      }
    }
  };

  // Validación y subida de audio
  const handleAudioDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      if (!file.type.startsWith("audio/")) {
        setAudioError("Formato de audio no soportado. Formatos: MP3, WAV, M4A, MP4.");
        setAudioFile(null);
      } else {
        setAudioError("");
        setAudioUploading(true);
        setTimeout(() => {
          setAudioUploading(false);
          setAudioFile(file);
        }, 2000);
      }
    }
  };

  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("audio/")) {
        setAudioError("Formato de audio no soportado. Formatos: MP3, WAV, M4A, MP4.");
        setAudioFile(null);
      } else {
        setAudioError("");
        setAudioUploading(true);
        setTimeout(() => {
          setAudioUploading(false);
          setAudioFile(file);
        }, 2000);
      }
    }
  };

  // Crear una voz nueva
  const handleSubmit = (e) => {
    e.preventDefault();
    if (modalVoiceName && modalPersonality && imageFile && audioFile) {
      const audioUrl = URL.createObjectURL(audioFile);

      const newVoice = {
        id: Date.now(),
        name: modalVoiceName,
        emotion: modalPersonality,
        language: "Español",
        accent: "Latino Neutro",
        description:
          "Generada con IA, configurada como " + modalPersonality + " para clonación rápida.",
        profileImage: imageFile,
        avatar: null,
        isNew: true,
        tags: ["Multilingual", "Uniclick"],
        audioUrl: audioUrl,
      };

      setMyVoices([newVoice, ...myVoices]);

      setModalVoiceName("");
      setModalPersonality("");
      setImageFile(null);
      setAudioFile(null);
      setImageError("");
      setAudioError("");
      setIsModalOpen(false);
    } else {
      alert("Por favor, completa todos los campos y sube los archivos requeridos.");
    }
  };

  // Eliminar voz
  const handleDeleteVoice = (voiceId, isMyVoice = true) => {
    if (isMyVoice) {
      setMyVoices(myVoices.filter((v) => v.id !== voiceId));
    }
    setShowDropdown(null);
  };

  // Tarjeta de Voz
  const VoiceCard = ({ voice, isMyVoice = false }) => {
    const audioRefCard = useRef(null);
    const isPlaying = playingStates[voice.id] || false;
    const voiceDropdownId = isMyVoice ? `my-${voice.id}` : `featured-${voice.id}`;

    const togglePlay = () => {
      if (audioRefCard.current) {
        if (audioRefCard.current.paused) {
          audioRefCard.current.play();
        } else {
          audioRefCard.current.pause();
        }
      }
      setPlayingStates((prev) => ({
        ...prev,
        [voice.id]: !prev[voice.id],
      }));
    };

    const handleAudioEnded = () => {
      setPlayingStates((prev) => ({ ...prev, [voice.id]: false }));
    };

    return (
      <div className="bg-white p-6 rounded-xl border-2 border-gray-300 relative transition-transform duration-200 hover:scale-105">
        {/* Insignia "Nuevo" y menú "...", en la esquina superior derecha */}
        <div className="absolute top-2 right-2 flex items-center space-x-2">
          {voice.isNew && (
            <span className="bg-green-100 text-green-700 rounded-full px-2 py-1 text-xs font-semibold">
              Nuevo
            </span>
          )}
          <button
            onClick={() =>
              setShowDropdown(
                showDropdown === voiceDropdownId ? null : voiceDropdownId
              )
            }
            className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <FaEllipsisV />
          </button>
          {showDropdown === voiceDropdownId && (
            <div className="absolute top-8 right-0 bg-white border-2 border-gray-300 rounded-lg py-2 z-10">
              <button
                onClick={() => handleDeleteVoice(voice.id, isMyVoice)}
                className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600"
              >
                Borrar
              </button>
            </div>
          )}
        </div>

        {/* Contenido principal */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12">
            <img
              src={
                voice.profileImage
                  ? URL.createObjectURL(voice.profileImage)
                  : voice.avatar
                  ? voice.avatar
                  : "img/User.png"
              }
              alt={`Perfil de ${voice.name}`}
              className="w-12 h-12 rounded-full object-cover"
            />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-gray-800">{voice.name}</h3>
            {/* Tipografía similar a los tags, sin cursiva */}
            <p className="text-sm font-medium text-purple-600 mt-1">
              {voice.emotion} | {voice.language} | {voice.accent}
            </p>
            {voice.description && (
              <p className="text-sm text-gray-700 mt-2">{voice.description}</p>
            )}
          </div>
        </div>

        {/* Tags */}
        {voice.tags && voice.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {voice.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-xs font-medium"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Reproducción de audio */}
        {voice.audioUrl && (
          <div className="mt-4 flex items-center">
            <button
              onClick={togglePlay}
              className="rounded-full w-10 h-10 flex items-center justify-center bg-purple-500 text-white hover:bg-purple-600 transition-transform hover:scale-105"
            >
              {isPlaying ? <FaPause /> : <FaPlay />}
            </button>

            {isPlaying && (
              <div className="ml-3 inline-flex items-end space-x-1">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 h-6 bg-gradient-to-t from-purple-600 to-purple-400 rounded-full"
                    style={{
                      animation: `soundwave 1s ease-in-out infinite`,
                      animationDelay: `${i * 0.15}s`,
                    }}
                  />
                ))}
              </div>
            )}
            <audio
              ref={audioRefCard}
              src={voice.audioUrl}
              onEnded={handleAudioEnded}
              style={{ display: "none" }}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    // Añadimos font-sans
    <div className="min-h-screen bg-gray-50 font-sans">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Sección: Mis Voces */}
        <section className="mb-16">
          <div className="flex justify-between items-center mb-8 pb-2 border-b-2 border-purple-200">
            <h2 className="text-2xl font-bold text-gray-900">Mis Voces</h2>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-2 bg-purple-500 text-white rounded-lg transition-colors duration-200 hover:bg-purple-600"
            >
              Crear Voz
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myVoices.map((voice) => (
              <VoiceCard key={voice.id} voice={voice} isMyVoice />
            ))}
          </div>
        </section>

        {/* Biblioteca de Voces */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">
            Biblioteca de Voces
          </h2>
          {/* Filtros */}
          <div className="mb-8 space-y-4 flex flex-wrap items-center gap-4">
            {/* Buscar */}
            <div className="flex-1 min-w-[200px] relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar voces..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 rounded-lg border-2 border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-300 transition-colors"
              />
            </div>

            {/* Filtro: Avatares (solo "Todos") */}
            <FilterDropdown
              label="Avatares"
              value={filterAvatar}
              onChange={handleFilterChange(setFilterAvatar)}
              options={[
                { label: "Todos", value: "" },
              ]}
            />

            {/* Filtro: Idioma */}
            <FilterDropdown
              label="Idioma"
              value={filterLanguage}
              onChange={handleFilterChange(setFilterLanguage)}
              options={[
                { label: "Todos", value: "" },
                { label: "Inglés", value: "Inglés" },
                { label: "Español", value: "Español" },
              ]}
            />

            {/* Filtro: Acento */}
            <FilterDropdown
              label="Acento"
              value={filterAccent}
              onChange={handleFilterChange(setFilterAccent)}
              options={[
                { label: "Todos", value: "" },
                { label: "Neutro", value: "Neutro" },
                { label: "Castellano", value: "Castellano" },
                { label: "Latino Neutro", value: "Latino Neutro" },
                { label: "Británico", value: "Británico" },
                { label: "Americano", value: "Americano" },
              ]}
            />

            {/* Filtro: Emoción */}
            <FilterDropdown
              label="Emoción"
              value={filterEmotion}
              onChange={handleFilterChange(setFilterEmotion)}
              options={[
                { label: "Todos", value: "" },
                { label: "Natural", value: "Natural" },
                { label: "Happy", value: "Happy" },
                { label: "Professional", value: "Professional" },
                { label: "Energetic", value: "Energetic" },
              ]}
            />

            {/* Botón "Advanced Filters" (opcional) */}
            <button className="px-4 py-2 border-2 border-purple-500 text-purple-500 rounded-lg hover:bg-purple-50 transition-colors flex items-center gap-2">
              Advanced Filters
              <FaChevronDown className="text-sm" />
            </button>
          </div>

          {/* Tarjetas de la biblioteca */}
          <div className="relative">
            {isLoading && (
              <div className="absolute inset-0 flex justify-center items-center z-10">
                <div className="w-8 h-8 border-4 border-purple-500 border-dotted rounded-full animate-spin"></div>
              </div>
            )}
            <div
              className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity duration-500 ${
                isLoading ? "opacity-0" : "opacity-100"
              }`}
            >
              {filteredFeaturedVoices.map((voice) => (
                <VoiceCard key={voice.id} voice={voice} isMyVoice={false} />
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Modal "Crear Nueva Voz" */}
      {isModalOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-300"
          onClick={() => setIsModalOpen(false)}
        >
          {/* FONDO OSCURO */}
          <div
            className="absolute inset-0 bg-black opacity-50 transition-opacity duration-300"
            onClick={(e) => e.stopPropagation()}
          ></div>

          {/* CONTENEDOR DEL MODAL */}
          <div
            className={`bg-white rounded-lg border-2 border-gray-300 z-50 w-full max-w-md mx-4 p-6 relative transform transition-all duration-300 ease-out ${
              modalVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 transition-colors"
            >
              ×
            </button>
            <h2 className="text-2xl font-bold text-purple-500 mb-6">
              Crear Nueva Voz
            </h2>
            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Subida de Imagen */}
              <div>
                <label className="block text-gray-700 mb-2">Imagen / GIF</label>
                <div
                  className="relative border-2 border-dashed border-purple-300 rounded-lg p-4 text-center cursor-pointer transition-all duration-200 hover:border-purple-400"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleImageDrop}
                  onClick={() => document.getElementById("imageInput").click()}
                >
                  <span className="text-gray-500">
                    Arrastra o haz clic para subir imagen/GIF (JPG, PNG, GIF, SVG)
                  </span>
                  <input
                    type="file"
                    id="imageInput"
                    accept=".jpg,.jpeg,.png,.gif,.svg"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                  {imageUploading && (
                    <div className="absolute inset-0 flex justify-center items-center bg-white bg-opacity-70">
                      <div className="w-8 h-8 border-4 border-purple-500 border-dotted rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
                {imageError && (
                  <p className="text-red-500 text-sm mt-2">{imageError}</p>
                )}
                {imageFile && !imageUploading && (
                  <div className="mt-2 flex items-center gap-2">
                    <FaFileImage className="text-purple-500" />
                    <p className="text-gray-800 text-sm max-w-xs truncate">
                      {imageFile.name}
                    </p>
                  </div>
                )}
              </div>

              {/* Nombre de la Voz */}
              <div>
                <label className="block text-gray-700 mb-2">
                  Nombre de la Voz
                </label>
                <input
                  type="text"
                  placeholder="Nombre de la voz"
                  value={modalVoiceName}
                  onChange={(e) => setModalVoiceName(e.target.value)}
                  className="w-full p-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 transition-colors"
                />
              </div>

              {/* Personalidad */}
              <div>
                <label className="block text-gray-700 mb-2">
                  Personalidad (Emoción)
                </label>
                <select
                  value={modalPersonality}
                  onChange={(e) => setModalPersonality(e.target.value)}
                  className="w-full p-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 transition-colors"
                >
                  <option value="">Selecciona una personalidad</option>
                  <option value="Natural">Natural</option>
                  <option value="Happy">Happy</option>
                  <option value="Professional">Professional</option>
                  <option value="Energetic">Energetic</option>
                </select>
              </div>

              {/* Subida de Audio */}
              <div>
                <label className="block text-gray-700 mb-2">Audio</label>
                <div
                  className="relative border-2 border-dashed border-purple-300 rounded-lg p-4 text-center cursor-pointer transition-all duration-200 hover:border-purple-400"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleAudioDrop}
                  onClick={() => document.getElementById("audioInput").click()}
                >
                  <span className="text-gray-500">
                    Arrastra o haz clic para subir audio (MP3, WAV, M4A, MP4)
                  </span>
                  <input
                    type="file"
                    id="audioInput"
                    accept=".mp3,.wav,.m4a,.mp4"
                    className="hidden"
                    onChange={handleAudioChange}
                  />
                  {audioUploading && (
                    <div className="absolute inset-0 flex justify-center items-center bg-white bg-opacity-70">
                      <div className="w-8 h-8 border-4 border-purple-500 border-dotted rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
                {audioError && (
                  <p className="text-red-500 text-sm mt-2">{audioError}</p>
                )}
                {audioFile && !audioUploading && (
                  <div className="mt-2 flex items-center gap-2">
                    <FaFileAudio className="text-purple-500" />
                    <p className="text-gray-800 text-sm max-w-xs truncate">
                      {audioFile.name}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-purple-500 text-white py-2 rounded-lg font-semibold transition-colors duration-300 hover:bg-purple-600"
              >
                Iniciar Clonación
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Estilos para la animación de las barras de audio */}
      <style>
        {`
          @keyframes soundwave {
            0% {
              transform: scaleY(0.3);
            }
            50% {
              transform: scaleY(1);
            }
            100% {
              transform: scaleY(0.3);
            }
          }
        `}
      </style>
    </div>
  );
};

export default AIVoicePlatform;