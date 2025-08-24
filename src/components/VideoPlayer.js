// VideoPlayer.jsx

import React from "react";
import { IoClose } from "react-icons/io5";
import {
  FaWhatsapp,
  FaTelegram,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin
} from "react-icons/fa";

const VideoPlayer = ({ onClose }) => {
  // URL del video
  const videoUrl =
    "https://player.vimeo.com/video/1049148249?badge=0&amp;autopause=0&amp;player_id=0&amp;app_id=58479&amp;autoplay=1";

  // Texto para compartir en redes
  const shareText = "Únete a aprender y optimiza tu empresa con Uniclick";
  const shareUrl = encodeURIComponent(window.location.href);

  // Íconos y enlaces de redes sociales
  const socialIcons = [
    {
      id: 1,
      name: "WhatsApp",
      icon: FaWhatsapp,
      color: "hover:text-green-500",
      shareUrl: `https://api.whatsapp.com/send?text=${encodeURIComponent(
        `${shareText} ${shareUrl}`
      )}`
    },
    {
      id: 2,
      name: "Telegram",
      icon: FaTelegram,
      color: "hover:text-blue-500",
      shareUrl: `https://t.me/share/url?url=${shareUrl}&text=${encodeURIComponent(
        shareText
      )}`
    },
    {
      id: 3,
      name: "Facebook",
      icon: FaFacebook,
      color: "hover:text-blue-600",
      shareUrl: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${encodeURIComponent(
        shareText
      )}`
    },
    {
      id: 4,
      name: "Twitter",
      icon: FaTwitter,
      color: "hover:text-blue-400",
      shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        shareText
      )}&url=${shareUrl}`
    },
    {
      id: 5,
      name: "Instagram",
      icon: FaInstagram,
      color: "hover:text-pink-500",
      shareUrl: `https://instagram.com/share?url=${shareUrl}`
    },
    {
      id: 6,
      name: "LinkedIn",
      icon: FaLinkedin,
      color: "hover:text-blue-700",
      shareUrl: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}&summary=${encodeURIComponent(
        shareText
      )}`
    }
  ];

  // Abre la ventana de compartir
  const handleShare = (url) => {
    window.open(url, "_blank", "width=600,height=400");
  };

  return (
    <div
      className="
        fixed inset-0 
        z-[999] 
        flex items-center justify-center 
        bg-black bg-opacity-50 
        p-4 md:p-8
      "
    >
      {/* Contenedor principal, ahora max-w-6xl */}
      <div
        className="
          w-full max-w-6xl 
          bg-white 
          rounded-[40px] 
          p-8 md:p-12 
          relative 
          overflow-hidden 
          border-2 border-gray-300 
          my-8
        "
      >
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-purple-600 to-transparent opacity-20"></div>
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-purple-600 to-transparent opacity-20"></div>

        {/* Botón Cerrar */}
        <button
          className="
            absolute top-4 right-4 z-20 
            w-10 h-10 
            bg-purple-500/10 hover:bg-purple-500/20 
            rounded-full 
            flex items-center justify-center 
            transition-all duration-300 
            backdrop-blur-sm 
            border border-purple-500/20
          "
          onClick={onClose}
        >
          <IoClose className="text-purple-800 text-2xl" />
        </button>

        {/* Contenido interno max-w-3xl para no ocupar el 100% */}
        <div className="w-full max-w-3xl mx-auto relative z-10">
          <div className="text-left mb-6 md:mb-8 transform transition-all duration-500 hover:scale-105">
            {/* Título más pequeño */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 font-inter leading-tight tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-purple-800 to-purple-500">
              Aprende a usar WhatsApp y el panel de control de Uniclick
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl font-outfit leading-relaxed backdrop-blur-sm bg-purple-50/80 p-3 md:p-4 rounded-lg">
              Conéctate y haz que tu empresa sea más óptima. Empecemos ahora a trabajar.
            </p>
          </div>

          {/* Contenedor del iframe (video) */}
          <div
            className="
              relative w-full bg-white rounded-[40px] 
              overflow-hidden border-2 border-gray-300 
              transform transition-all duration-500 
              hover:scale-[1.02]
            "
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-transparent pointer-events-none"></div>
            <div className="relative pt-[56.25%]">
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src={videoUrl}
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                title="Vimeo Video Player"
              ></iframe>
            </div>
          </div>

          {/* Botones de redes sociales */}
          <div className="mt-8 flex justify-center">
            <div className="flex flex-wrap justify-center gap-4 max-w-md">
              {socialIcons.map((social) => {
                const SocialIcon = social.icon;
                return (
                  <button
                    key={social.id}
                    onClick={() => handleShare(social.shareUrl)}
                    className={`
                      w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center 
                      transition-all duration-300 cursor-pointer hover:bg-purple-200 
                      ${social.color} group
                    `}
                    title={`Compartir en ${social.name}`}
                  >
                    <SocialIcon className="text-2xl text-purple-600 transition-transform duration-300 group-hover:scale-110" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;