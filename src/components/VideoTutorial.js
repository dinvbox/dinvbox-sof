// src/components/VideoTutorial.js

import React, { useState } from "react";
import styled from "styled-components";
import { IoClose } from "react-icons/io5";
import { Icon } from "@iconify/react";

/* ============= LAVADORA (LOADER) MORADA ============= */
const StyledLoaderWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;

  .loader {
    width: 120px;
    height: 150px;
    background-color: #fff;
    background-repeat: no-repeat;
    background-image: linear-gradient(#ddd 50%, #bbb 51%),
      linear-gradient(#ddd, #ddd),
      linear-gradient(#ddd, #ddd),
      radial-gradient(
        ellipse at center,
        #aaa 25%,
        #eee 26%,
        #eee 50%,
        transparent 55%
      ),
      radial-gradient(
        ellipse at center,
        #aaa 25%,
        #eee 26%,
        #eee 50%,
        transparent 55%
      ),
      radial-gradient(
        ellipse at center,
        #aaa 25%,
        #eee 26%,
        #eee 50%,
        transparent 55%
      );
    background-position: 0 20px, 45px 0, 8px 6px, 55px 3px, 75px 3px, 95px 3px;
    background-size: 100% 4px, 1px 23px, 30px 8px, 15px 15px, 15px 15px,
      15px 15px;
    position: relative;
    border-radius: 6%;
    animation: shake 3s ease-in-out infinite;
    transform-origin: 60px 180px;
  }

  .loader:before {
    content: "";
    position: absolute;
    left: 5px;
    top: 100%;
    width: 7px;
    height: 5px;
    background: #aaa;
    border-radius: 0 0 4px 4px;
    box-shadow: 102px 0 #aaa;
  }

  .loader:after {
    content: "";
    position: absolute;
    width: 95px;
    height: 95px;
    left: 0;
    right: 0;
    margin: auto;
    bottom: 20px;
    background-color: #f3e8ff;
    background-image: linear-gradient(
        to right,
        #9f7aea66 0%,
        #9f7aea66 49%,
        transparent 50%,
        transparent 100%
      ),
      linear-gradient(135deg, #9f7aea 50%, #7c3aed 51%);
    background-size: 30px 100%, 90px 80px;
    background-repeat: repeat, no-repeat;
    background-position: 0 0;
    border-radius: 50%;
    box-sizing: border-box;
    border: 10px solid #9f7aea;
    box-shadow: 0 0 0 4px #7c3aed33 inset, 0 0 6px 6px #0002 inset;
    animation: spin 3s ease-in-out infinite;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    50% {
      transform: rotate(360deg);
    }
    75% {
      transform: rotate(750deg);
    }
    100% {
      transform: rotate(1800deg);
    }
  }

  @keyframes shake {
    65%,
    80%,
    88%,
    96% {
      transform: rotate(0.5deg);
    }
    50%,
    75%,
    84%,
    92% {
      transform: rotate(-0.5deg);
    }
    0%,
    50%,
    100% {
      transform: rotate(0);
    }
  }
`;

const Loader = () => (
  <StyledLoaderWrapper>
    <div className="loader" />
  </StyledLoaderWrapper>
);
/* =================================================== */

/**
 * Componente de videotutorial.
 * Se muestra como pop-up cuando isOpen=true.
 *
 * Props:
 * - isOpen (bool): muestra/oculta el pop-up
 * - onClose (func): cierra el pop-up
 * - qrCode (string base64): QR real desde el backend
 * - requestNewQR (func): volver a pedir un nuevo QR
 */
const VideoPlayer = ({ isOpen, onClose, qrCode, requestNewQR }) => {
  const [selectedPlatform, setSelectedPlatform] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showMobileVideoFullscreen, setShowMobileVideoFullscreen] =
    useState(false);

  // Estado para controlar el pop-up de confirmación de cierre
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  // Si NO está abierto, no renderizamos nada
  if (!isOpen) return null;

  // URL del video principal (pausado => autoplay=0)
  const mainVideoUrl =
    "https://player.vimeo.com/video/1049148249?badge=0&autopause=0&player_id=0&app_id=58479&autoplay=0";

  // URLs de Android y iPhone (autoplay=1)
  const androidVideoUrl =
    "https://player.vimeo.com/video/1051127572?badge=0&autopause=0&player_id=0&app_id=58479&autoplay=1";
  const iphoneVideoUrl =
    "https://player.vimeo.com/video/1050785377?badge=0&autopause=0&player_id=0&app_id=58479&autoplay=1";

  // Seleccionar plataforma
  const handlePlatformSelect = (platform) => {
    setSelectedPlatform(platform);
    setShowMobileVideoFullscreen(false);
  };

  // Regresar a la pantalla principal
  const handleBack = () => {
    setSelectedPlatform(null);
    setShowMobileVideoFullscreen(false);
  };

  // Obtener URL del video según la plataforma
  const getVideoUrlByPlatform = () => {
    if (selectedPlatform === "android") return androidVideoUrl;
    if (selectedPlatform === "iphone") return iphoneVideoUrl;
    return mainVideoUrl; // Pantalla principal => pausado
  };

  // Al pulsar "Refrescar código QR"
  const handleRefreshQR = () => {
    setIsRefreshing(true);
    // Pedir un nuevo QR
    requestNewQR();
    // Tras unos segundos, paramos la lavadora
    setTimeout(() => {
      setIsRefreshing(false);
    }, 3000);
  };

  // =========================================
  // MANEJO DEL CIERRE CON POP-UP PERSONALIZADO
  // =========================================
  const handleClose = () => {
    // Si estamos en la parte del QR (selectedPlatform !== null),
    // mostramos el pop-up de confirmación
    if (selectedPlatform !== null) {
      setShowCloseConfirm(true);
    } else {
      // Si no estamos en QR, cerramos directo
      onClose();
    }
  };

  // Usuario confirma el cierre en el pop-up
  const confirmClose = () => {
    setShowCloseConfirm(false);
    onClose();
  };

  // Usuario cancela el cierre en el pop-up
  const cancelClose = () => {
    setShowCloseConfirm(false);
  };

  return (
    // Overlay principal que oscurece el fondo
    <div className="fixed inset-0 z-[999] bg-black bg-opacity-50 flex items-center justify-center">
      {/* Contenedor del modal con fondo rosado/blanco y gradientes */}
      <div
        className="
          w-full 
          max-w-4xl
          bg-white
          rounded-[40px]
          p-8 md:p-12
          relative
          overflow-hidden
          border-2 border-gray-300
          shadow-lg
          my-4
          mx-4
          overflow-y-auto
          max-h-[95vh]
        "
      >
        {/* Gradientes superpuestos (parte superior e inferior) */}
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-purple-500 to-transparent opacity-20 pointer-events-none"></div>
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-purple-500 to-transparent opacity-20 pointer-events-none"></div>

        {/* Botón X principal (usa handleClose en lugar de onClose directo) */}
        <button
          onClick={handleClose}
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
        >
          <IoClose className="text-purple-800 text-2xl" />
        </button>

        {/* Contenido interno */}
        <div>
          {/* ==================== PANTALLA PRINCIPAL (elige plataforma) ==================== */}
          {selectedPlatform === null ? (
            <div>
              {/* Título */}
              <div className="text-left mb-6 md:mb-8">
                <h1
                  className="
                    text-3xl sm:text-4xl md:text-5xl lg:text-6xl 
                    font-bold mb-4 md:mb-6 
                    font-inter leading-tight tracking-tighter 
                    bg-clip-text text-transparent 
                    bg-gradient-to-r from-purple-800 to-purple-500
                  "
                >
                  Comunícate de forma rápida y sencilla
                </h1>
              </div>

              {/* Video principal (desktop) */}
              <div className="hidden lg:block">
                <div
                  className="
                    relative w-full bg-white rounded-[40px] 
                    overflow-hidden border-2 border-gray-300 
                    transform transition-all duration-500 
                    hover:scale-[1.02] mb-8 shadow-sm
                  "
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-transparent pointer-events-none"></div>
                  <div className="relative pt-[56.25%]">
                    <iframe
                      className="absolute top-0 left-0 w-full h-full"
                      src={mainVideoUrl}
                      frameBorder="0"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                      title="Vimeo Video Player"
                    ></iframe>
                  </div>
                </div>
              </div>

              {/* Botón "Ver video" en móvil/tablet */}
              <div className="lg:hidden text-center mb-8">
                <button
                  className="
                    px-6 py-3 
                    bg-purple-600 text-white 
                    rounded-lg hover:bg-purple-700 
                    transition-all duration-300 
                    font-semibold shadow-md
                    flex items-center gap-2 justify-center
                    mx-auto
                  "
                  onClick={() => setShowMobileVideoFullscreen(true)}
                >
                  <Icon icon="mingcute:video-fill" width="24" height="24" />
                  Ver vídeo
                </button>
              </div>

              {/* Texto e instructivo */}
              <div className="text-center mb-6">
                <Icon
                  icon="ic:round-arrow-downward"
                  width="32"
                  height="32"
                  className="mx-auto text-gray-600"
                />
                <p
                  className="
                    text-base sm:text-lg md:text-xl text-gray-700 max-w-2xl mx-auto
                    font-outfit leading-relaxed mt-4
                  "
                >
                  Con <strong>WhatsApp</strong>, escanea el código QR para
                  conectar tu cuenta y activar tu IA. Elige una de las
                  siguientes plataformas para continuar.
                </p>
              </div>

              {/* Botones Android / iPhone */}
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => handlePlatformSelect("android")}
                  className="
                    px-6 py-3 
                    bg-purple-600 text-white 
                    rounded-lg hover:bg-purple-700 
                    transition-all duration-300 
                    font-semibold shadow-md
                    flex items-center gap-2
                  "
                >
                  <Icon icon="ic:baseline-android" width="24" height="24" />
                  Android
                </button>
                <button
                  onClick={() => handlePlatformSelect("iphone")}
                  className="
                    px-6 py-3 
                    bg-purple-600 text-white 
                    rounded-lg hover:bg-purple-700 
                    transition-all duration-300 
                    font-semibold shadow-md
                    flex items-center gap-2
                  "
                >
                  <Icon icon="ri:apple-fill" width="24" height="24" />
                  iPhone
                </button>
              </div>
            </div>
          ) : (
            // ===================== PANTALLA SECUNDARIA (QR) =====================
            <div>
              {/* Barra superior con botón Atrás y Pasos */}
              <div className="flex items-center mb-8 gap-4">
                {/* Botón atrás */}
                <button
                  onClick={handleBack}
                  className="text-gray-600 hover:text-gray-800 text-sm flex items-center"
                >
                  <span className="mr-1">&larr;</span> Atrás
                </button>

                {/* Paso 1 y Paso 2 */}
                <div className="flex-1 flex flex-col md:flex-row md:justify-center items-center gap-4 text-center">
                  <span className="text-gray-600 text-sm font-semibold flex items-center gap-1">
                    <Icon
                      icon="streamline:check-solid"
                      width="14"
                      height="14"
                      className="text-green-600"
                    />
                    Paso 1
                  </span>
                  <span className="text-gray-800 text-sm font-semibold flex items-center gap-1">
                    <Icon icon="ion:qr-code" width="16" height="16" />
                    Paso 2
                  </span>
                </div>
              </div>

              {/* Título e instrucciones */}
              <div className="text-center mb-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-purple-700">
                  Conectando WhatsApp en{" "}
                  {selectedPlatform === "android" ? "Android" : "iPhone"}
                </h2>
                <p className="text-gray-600">
                  Sigue las instrucciones para vincular tu dispositivo.
                </p>
              </div>

              {/* 2 columnas: Teléfono (desktop) + QR real */}
              <div className="flex flex-col lg:flex-row items-center gap-8 mt-6">
                {/* Teléfono con video (autoplay=1) en desktop */}
                <div className="hidden lg:flex flex-1 w-full justify-center">
                  <div
                    className="
                      relative w-full max-w-[220px] lg:max-w-[260px]
                      aspect-[9/19] 
                      bg-gray-100 
                      rounded-[2rem] 
                      overflow-hidden 
                      shadow-inner
                    "
                  >
                    <div
                      className="
                        absolute inset-0 z-10 pointer-events-none 
                        rounded-[2rem] border-[8px] border-black/20
                      "
                    ></div>
                    <iframe
                      className="absolute top-0 left-0 w-full h-full"
                      src={getVideoUrlByPlatform()}
                      frameBorder="0"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                      title="Vimeo Video Player"
                    ></iframe>
                  </div>
                </div>

                {/* Botón "Ver vídeo" (móvil) */}
                <div className="lg:hidden w-full text-center">
                  <button
                    className="
                      px-6 py-3 
                      bg-purple-600 text-white 
                      rounded-lg hover:bg-purple-700 
                      transition-all duration-300 
                      font-semibold shadow-md
                      flex items-center gap-2 justify-center
                      mx-auto
                    "
                    onClick={() => setShowMobileVideoFullscreen(true)}
                  >
                    <Icon icon="mingcute:video-fill" width="24" height="24" />
                    Ver vídeo
                  </button>
                </div>

                {/* QR real + botón refrescar */}
                <div
                  className="
                    w-full lg:w-1/2 
                    p-6 
                    bg-purple-50 
                    rounded-xl 
                    border border-purple-200 
                    text-center 
                    shadow-md 
                    relative
                  "
                >
                  {isRefreshing ? (
                    <Loader />
                  ) : qrCode ? (
                    <img
                      src={qrCode}
                      alt="Código QR de WhatsApp"
                      className="mx-auto mb-4 w-48 h-48 object-contain"
                    />
                  ) : (
                    <Loader />
                  )}

                  {/* Texto según plataforma */}
                  {selectedPlatform === "android" ? (
                    <p className="text-gray-700 mb-2 leading-relaxed">
                      Para hallar el escáner QR de WhatsApp, toca Menú{" "}
                      <Icon
                        icon="iconamoon:menu-kebab-vertical-bold"
                        width="20"
                        height="20"
                        className="inline-block mx-1 text-gray-700"
                      />
                      &gt; Configuración{" "}
                      <Icon
                        icon="material-symbols:settings"
                        width="20"
                        height="20"
                        className="inline-block mx-1 text-gray-700"
                      />
                      &gt; Dispositivos vinculados &gt; Vincular un dispositivo.
                    </p>
                  ) : (
                    <p className="text-gray-700 mb-2 leading-relaxed">
                      Configuración{" "}
                      <Icon
                        icon="material-symbols:settings"
                        width="20"
                        height="20"
                        className="inline-block mx-1 text-gray-700"
                      />
                      &gt; Dispositivos vinculados &gt; Vincular un dispositivo.
                    </p>
                  )}

                  <button
                    onClick={() =>
                      alert("Redirigiendo a página de soporte o ayuda...")
                    }
                    className="block mx-auto text-purple-600 underline text-sm mb-4"
                  >
                    ¿Problemas para conectar?
                  </button>

                  {/* Botón "Refrescar QR" */}
                  <button
                    onClick={handleRefreshQR}
                    className="
                      px-6 py-3
                      bg-purple-600 
                      text-white 
                      rounded-lg 
                      hover:bg-purple-700 
                      transition-all duration-300 
                      font-semibold
                      flex items-center gap-2 justify-center
                      mx-auto
                    "
                  >
                    <Icon
                      icon="svg-spinners:12-dots-scale-rotate"
                      width="24"
                      height="24"
                    />
                    Refrescar código QR
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* OVERLAY para vídeo fullscreen (móvil/tablet) */}
      {showMobileVideoFullscreen && (
        <div className="lg:hidden fixed inset-0 z-[1000] bg-black flex items-center justify-center">
          <button
            className="
              absolute top-4 right-4
              w-10 h-10
              bg-black/30 hover:bg-black/50
              text-white
              flex items-center justify-center
              rounded-full
            "
            onClick={() => setShowMobileVideoFullscreen(false)}
          >
            <IoClose className="text-2xl" />
          </button>
          <div className="relative w-full h-full">
            <iframe
              className="absolute inset-0 w-full h-full"
              src={getVideoUrlByPlatform()}
              frameBorder="0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              title="Vimeo Video Player"
            ></iframe>
          </div>
        </div>
      )}

      {/* =============== POP-UP DE CONFIRMACIÓN DE CIERRE =============== */}
      {showCloseConfirm && (
        <div
          className="
            fixed inset-0
            flex items-center justify-center
            z-[1001]
            bg-black bg-opacity-60
          "
        >
          {/* Contenedor del pop-up */}
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 relative">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              ¿Estás seguro que deseas salir?
            </h3>
            <p className="text-gray-600 mb-6">
              Todavía estás iniciando sesión en WhatsApp. Si cierras ahora, el
              proceso podría fallar.
            </p>

            {/* Botones de Cancelar / Aceptar */}
            <div className="flex justify-end gap-3">
              <button
                onClick={cancelClose}
                className="
                  px-5 py-2 
                  rounded-lg border border-gray-300 
                  text-gray-700
                  hover:bg-gray-100
                  transition-all
                "
              >
                Cancelar
              </button>
              <button
                onClick={confirmClose}
                className="
                  px-5 py-2 
                  rounded-lg bg-purple-600 
                  text-white 
                  hover:bg-purple-700
                  transition-all
                "
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;