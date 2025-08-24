import { useState } from "react";
import { FaHeart, FaShare, FaUser, FaTimes } from "react-icons/fa";

const VideoFeedPlatform = () => {
  // Lista de videos
  const [videos, setVideos] = useState([
    {
      id: 1,
      userProfilePic: "img/Danieldtoro.png",
      username: "Danieldtoro",
      title: "Cómo conectar WhatsApp",
      siteUrl: "https://tusitio.com/contenido/como-conectar-whatsapp",
      likes: 1234,
      isLiked: false,
      baseVideoUrl: "https://player.vimeo.com/video/1049148249"
    },
    {
      id: 2,
      userProfilePic: "img/Danieldtoro.png",
      username: "Danieldtoro",
      title: "Cómo crear una personalidad",
      siteUrl: "https://tusitio.com/contenido/como-crear-una-personalidad",
      likes: 2567,
      isLiked: false,
      baseVideoUrl: "https://player.vimeo.com/video/1049148249"
    },
    {
      id: 3,
      userProfilePic: "img/Danieldtoro.png",
      username: "Danieldtoro",
      title: "Cómo humanizar la IA",
      siteUrl: "https://tusitio.com/contenido/como-humanizar-la-ia",
      likes: 3891,
      isLiked: false,
      baseVideoUrl: "https://player.vimeo.com/video/1049148249"
    },
    {
      id: 4,
      userProfilePic: "img/Danieldtoro.png",
      username: "Danieldtoro",
      title: "Cómo organizar los leads",
      siteUrl: "https://tusitio.com/contenido/como-organizar-los-leads",
      likes: 1789,
      isLiked: false,
      baseVideoUrl: "https://player.vimeo.com/video/1049148249"
    },
    {
      id: 5,
      userProfilePic: "img/Danieldtoro.png",
      username: "Danieldtoro",
      title: "Cómo agendar tu cita y ver las citas que te agendó tu asistente virtual",
      siteUrl: "https://tusitio.com/contenido/como-agendar-tu-cita",
      likes: 4562,
      isLiked: false,
      baseVideoUrl: "https://player.vimeo.com/video/1049148249"
    }
  ]);

  // Dar "like" o quitar "like"
  const handleLike = (videoId) => {
    setVideos((prev) =>
      prev.map((video) =>
        video.id === videoId
          ? { 
              ...video, 
              likes: video.isLiked ? video.likes - 1 : video.likes + 1, 
              isLiked: !video.isLiked 
            }
          : video
      )
    );
  };

  // Control del popup (modal)
  const [showModal, setShowModal] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(null);

  const handleOpenModal = (baseUrl) => {
    // Reproducir automáticamente cuando se abra el modal
    const autoplayUrl = `${baseUrl}?badge=0&autopause=0&player_id=0&app_id=58479&autoplay=1`;
    setSelectedVideoUrl(autoplayUrl);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setSelectedVideoUrl(null);
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/*
          Con "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" 
          adaptamos el diseño a pantallas pequeñas, medianas y grandes.
        */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {videos.map((video) => {
            // Iframe en pausa, sin controles, sin sonido
            const pausedPreviewUrl = `${video.baseVideoUrl}?badge=0&autopause=0&player_id=0&app_id=58479&autoplay=0&muted=1&controls=0`;

            return (
              <div
                key={video.id}
                className="bg-white rounded-xl border-2 border-gray-200 shadow-sm overflow-hidden transform transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-gray-300"
                role="article"
                aria-label={`Video explicativo: ${video.title}`}
              >
                {/* Contenedor del iframe en pausa */}
                <div className="relative group">
                  <div className="relative w-full h-0 pb-[56.25%]">
                    <iframe
                      src={pausedPreviewUrl}
                      title={video.title}
                      className="absolute top-0 left-0 w-full h-full pointer-events-none"
                      frameBorder="0"
                      allow="autoplay; fullscreen"
                      loading="lazy"
                    ></iframe>
                  </div>
                  {/* Overlay con botón "Preview" */}
                  <div
                    className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer"
                    onClick={() => handleOpenModal(video.baseVideoUrl)}
                  >
                    <span className="text-white text-lg font-medium px-4 py-2 rounded-full bg-black bg-opacity-50 backdrop-blur-sm">
                      Preview
                    </span>
                  </div>
                </div>

                {/* Sección inferior: perfil, título, links, etc. */}
                <div className="p-4 space-y-3">
                  {/* Perfil del autor */}
                  <div className="flex items-center space-x-3">
                    {video.userProfilePic ? (
                      <img
                        src={video.userProfilePic}
                        alt={video.username}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-100"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center ring-2 ring-gray-100">
                        <FaUser className="text-gray-400" />
                      </div>
                    )}
                    <span className="font-medium text-gray-800 hover:text-gray-900 cursor-pointer">
                      {video.username}
                    </span>
                  </div>

                  {/* Título */}
                  <h3 className="text-base font-semibold text-gray-900 line-clamp-2 hover:text-gray-700 cursor-pointer">
                    {video.title}
                  </h3>

                  {/* Enlace sitio de contenido */}
                  <a
                    href={video.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline block"
                  >
                    Visitar contenido
                  </a>

                  {/* Botones "Like" y "Compartir" */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => handleLike(video.id)}
                      className="flex items-center space-x-2 group"
                      aria-label={video.isLiked ? "Quitar me gusta" : "Dar me gusta"}
                    >
                      <FaHeart
                        className={`${
                          video.isLiked ? "text-red-500" : "text-gray-400"
                        } transform transition-all duration-300 group-hover:scale-110`}
                      />
                      <span className="text-gray-600">
                        {video.likes.toLocaleString()}
                      </span>
                    </button>

                    <button
                      className="flex items-center space-x-2 text-gray-500 hover:text-gray-700 transition-colors duration-300 group"
                      aria-label="Compartir video"
                    >
                      <FaShare className="transform transition-all duration-300 group-hover:scale-110" />
                      <span>Compartir</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Popup/Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-70">
          <div className="relative bg-white w-full max-w-2xl rounded-lg overflow-hidden shadow-lg">
            {/* Botón X para cerrar el modal */}
            <button
              onClick={handleCloseModal}
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-900"
              aria-label="Cerrar video"
            >
              <FaTimes size={24} />
            </button>

            {/* Contenedor con relación 16:9 */}
            <div className="w-full h-0 pb-[56.25%] relative">
              <iframe
                src={selectedVideoUrl}
                title="Video explicativo"
                className="absolute top-0 left-0 w-full h-full"
                frameBorder="0"
                allow="autoplay; fullscreen"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoFeedPlatform;
