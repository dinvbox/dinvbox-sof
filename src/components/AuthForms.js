// src/components/AuthForms.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FaEye,
  FaEyeSlash,
  FaSpinner,
  FaGoogle,
  FaWhatsapp,
  FaTelegram,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
} from "react-icons/fa";
import { Icon } from "@iconify/react";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

/** 
 * URL base de tu backend.
 * Debe ser la misma que uses en el resto de la app.
 */
const BACKEND_URL = "https://uniclick-backend.onrender.com";

/**
 * buildFullAvatarUrl:
 * - Si la URL ya es absoluta o base64 (http/https/data:), la retorna tal cual.
 * - Si es un path parcial (por ejemplo, "uploads/foto.png"), se concatena con BACKEND_URL.
 */
const buildFullAvatarUrl = (partialUrl) => {
  if (!partialUrl) return "";
  if (
    partialUrl.startsWith("http://") ||
    partialUrl.startsWith("https://") ||
    partialUrl.startsWith("data:")
  ) {
    return partialUrl;
  }
  return `${BACKEND_URL}/${partialUrl}`;
};

/** 
 * URL de tu video de bienvenida.
 */
const VIDEO_URL =
  "https://player.vimeo.com/video/1067407225?badge=0&amp;autopause=0&amp;player_id=0&amp;app_id=58479";

const AuthForms = () => {
  const navigate = useNavigate();

  // ----------------------------------------------------------------
  // useEffect para detectar si YA hay sesión (token en localStorage).
  // ----------------------------------------------------------------
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/login");
    }
  }, [navigate]);

  // Estado para la sección fullscreen (móvil) que muestra el video
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Estado para determinar si estamos en Login o Registro
  const [isLogin, setIsLogin] = useState(true);

  // Estados de carga y errores
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Estado para el formulario
  const [formData, setFormData] = useState({
    nombre: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
  });

  // Estados para "Olvidaste tu contraseña"
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");

  // Para mostrar/ocultar la contraseña
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ----------------------------------------------------------
  // VALIDACIONES BÁSICAS
  // ----------------------------------------------------------
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[!@#$%^&*]/.test(password)) strength += 1;
    return strength;
  };

  const getPasswordStrengthLabel = (strength) => {
    if (strength === 0) return "";
    if (strength === 1) return "Débil";
    if (strength === 2) return "Media";
    if (strength >= 3) return "Fuerte";
  };

  const getPasswordStrengthColor = (strength) => {
    if (strength === 1) return "bg-red-500";
    if (strength === 2) return "bg-yellow-500";
    if (strength >= 3) return "bg-green-500";
    return "bg-gray-200";
  };

  // ----------------------------------------------------------
  // MANEJO DEL FORMULARIO
  // ----------------------------------------------------------
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case "email":
        if (!validateEmail(value)) {
          newErrors.email = "Formato de correo inválido";
        } else {
          delete newErrors.email;
        }
        break;
      case "password":
        if (value.length < 8) {
          newErrors.password = "La contraseña debe tener al menos 8 caracteres";
        } else {
          delete newErrors.password;
        }
        break;
      case "confirmPassword":
        if (value !== formData.password) {
          newErrors.confirmPassword = "Las contraseñas no coinciden";
        } else {
          delete newErrors.confirmPassword;
        }
        break;
      case "username":
        if (value.length < 3) {
          newErrors.username = "El usuario debe tener al menos 3 caracteres";
        } else {
          delete newErrors.username;
        }
        break;
      case "nombre":
        if (value.trim() === "") {
          newErrors.nombre = "El nombre es obligatorio";
        } else {
          delete newErrors.nombre;
        }
        break;
      default:
        break;
    }
    setErrors(newErrors);
  };

  // ----------------------------------------------------------
  // SUBMIT (LOGIN O REGISTRO)
  // ----------------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Limpiar errores previos de submit
    setErrors((prev) => {
      const newObj = { ...prev };
      delete newObj.submit;
      return newObj;
    });

    // Checar confirmación de password si es Registro
    if (!isLogin && formData.password !== formData.confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: "Las contraseñas no coinciden",
      }));
      setLoading(false);
      return;
    }

    // Armamos el payload
    let payload = {
      email: formData.email,
      password: formData.password,
    };

    if (!isLogin) {
      // Campos extra de Registro
      payload.nombre = formData.nombre;
      payload.username = formData.username;
      payload.role = formData.role;
    }

    // Llamamos al endpoint
    try {
      let resp;
      if (isLogin) {
        // === LOGIN ===
        resp = await axios.post(`${BACKEND_URL}/api/login`, payload, {
          withCredentials: true,
        });
      } else {
        // === REGISTRO ===
        resp = await axios.post(`${BACKEND_URL}/api/register`, payload, {
          withCredentials: true,
        });
      }

      // Guardamos el token en localStorage
      localStorage.setItem("token", resp.data.token);

      // Guardar datos de usuario (opcionales)
      const userData = resp.data.user;
      localStorage.setItem("userId", userData.id);
      localStorage.setItem(
        "userName",
        userData.full_name || userData.username || ""
      );
      const fullAvatar = buildFullAvatarUrl(userData.avatar_url || "");
      localStorage.setItem("avatarUrl", fullAvatar);

      // Redirigir al panel
      navigate("/dashboard");
    } catch (error) {
      console.error("Error en Auth:", error);
      if (error.response && error.response.data && error.response.data.message) {
        setErrors((prev) => ({
          ...prev,
          submit: error.response.data.message,
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          submit: "Ocurrió un error en la autenticación",
        }));
      }
    }

    setLoading(false);
  };

  // ----------------------------------------------------------
  // MANEJO "OLVIDASTE TU CONTRASEÑA"
  // ----------------------------------------------------------
  const handleForgotPassword = () => {
    setShowForgotPassword(true);
  };

  const handleRecoverPassword = (e) => {
    e.preventDefault();
    if (validateEmail(recoveryEmail)) {
      // Aquí llamarías a /api/forgot_password
      console.log(`Correo de recuperación enviado a: ${recoveryEmail}`);
      setShowForgotPassword(false);
      setRecoveryEmail("");
    } else {
      setErrors((prev) => ({
        ...prev,
        recovery: "Formato de correo inválido",
      }));
    }
  };

  // ----------------------------------------------------------
  // LOGIN CON GOOGLE
  // ----------------------------------------------------------
  const handleGoogleLogin = () => {
    window.location.href = `${BACKEND_URL}/auth/google`;
  };

  // ----------------------------------------------------------
  // COMPARTIR EN REDES (código de ejemplo)
  // ----------------------------------------------------------
  const shareText =
    "Simplifica tu facturación electrónica y haz que tu empresa sea más eficiente. ¡Empieza ahora con Dinvbox!";
  const shareUrl = encodeURIComponent(window.location.href);

  const socialIcons = [
    {
      id: 1,
      name: "WhatsApp",
      icon: FaWhatsapp,
      color: "hover:text-green-500",
      shareUrl: `https://api.whatsapp.com/send?text=${encodeURIComponent(
        `${shareText} ${shareUrl}`
      )}`,
    },
    {
      id: 2,
      name: "Telegram",
      icon: FaTelegram,
      color: "hover:text-blue-500",
      shareUrl: `https://t.me/share/url?url=${shareUrl}&text=${encodeURIComponent(
        shareText
      )}`,
    },
    {
      id: 3,
      name: "Facebook",
      icon: FaFacebook,
      color: "hover:text-blue-600",
      shareUrl: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}&quote=${encodeURIComponent(
        shareText
      )}`,
    },
    {
      id: 4,
      name: "Twitter",
      icon: FaTwitter,
      color: "hover:text-blue-400",
      shareUrl: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        shareText
      )}&url=${shareUrl}`,
    },
    {
      id: 5,
      name: "Instagram",
      icon: FaInstagram,
      color: "hover:text-pink-500",
      shareUrl: `https://instagram.com/share?url=${shareUrl}`,
    },
    {
      id: 6,
      name: "LinkedIn",
      icon: FaLinkedin,
      color: "hover:text-blue-700",
      shareUrl: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}&summary=${encodeURIComponent(
        shareText
      )}`,
    },
  ];

  const handleShare = (url) => {
    window.open(url, "_blank", "width=600,height=400");
  };

  // ----------------------------------------------------------
  // RETORNO DE NUESTRO COMPONENTE
  // ----------------------------------------------------------
  return (
    <div className="min-h-screen flex flex-col lg:flex-row overflow-y-auto">
      {/* COLUMNA IZQUIERDA (VIDEO en escritorio) */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col items-start justify-center p-4 md:p-8 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-[#ff9214]/60 to-transparent opacity-100"></div>
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#ff9214]/60 to-transparent opacity-100"></div>

        <div className="w-full max-w-3xl mx-auto relative z-10 my-8">
          <div className="text-left mb-6 md:mb-8 transform transition-all duration-500 hover:scale-105">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 font-inter leading-tight tracking-tighter text-[#ff9214]">
              Aprende a facturar y a usar el panel de control de Dinvbox
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-2xl font-outfit leading-relaxed backdrop-blur-sm bg-[#ff9214]/10 p-3 md:p-4 rounded-lg">
              Simplifica tu facturación electrónica y haz que tu empresa sea más
              eficiente.
              <br />
              ¡Empieza ahora con Dinvbox!
            </p>
          </div>

          {/* Video en Desktop */}
          <div
            className="
              relative w-full bg-white rounded-[40px]
              overflow-hidden border-2 border-gray-300
              transform transition-all duration-500
              hover:scale-[1.02]
            "
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-[#ff9214]/20 to-transparent pointer-events-none"></div>
            <div className="relative pt-[56.25%]">
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src={VIDEO_URL}
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                title="Video Desktop"
              ></iframe>
            </div>
          </div>

          {/* Botones para compartir en redes */}
          <div className="mt-8 flex justify-center">
            <div className="flex flex-wrap justify-center gap-4 max-w-md">
              {socialIcons.map((social) => {
                const SocialIcon = social.icon;
                return (
                  <button
                    key={social.id}
                    onClick={() => handleShare(social.shareUrl)}
                    className={`
                      w-12 h-12 bg-[#ff9214]/10 rounded-full flex items-center justify-center
                      transition-all duration-300 cursor-pointer hover:bg-[#ff9214]/20
                      ${social.color} group
                    `}
                    title={`Compartir en ${social.name}`}
                  >
                    <SocialIcon className="text-2xl text-[#ff9214] transition-transform duration-300 group-hover:scale-110" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* COLUMNA DERECHA (Formularios + Botón "Ver video" en móvil/tablet) */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full mx-auto space-y-8">

          {/* LOGO DINVBOX - Se muestra encima del título */}
          <div className="flex items-center justify-center mt-4">
            <img
              src="/img/logo-claro.png"
              alt="Logo Dinvbox"
              className="h-12 object-contain"
            />
          </div>

          {/* Botón "Ver video" (sólo en móvil/tablet) */}
          <div className="lg:hidden flex justify-center">
            <button
              onClick={() => setShowVideoModal(true)}
              className="
                group relative flex justify-center py-3 px-4 border border-transparent
                text-sm font-medium rounded-xl text-white
                bg-[#ff9214]
                hover:brightness-110
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff9214]
                transition-all duration-200 transform hover:scale-[1.02]
              "
            >
              Ver video
            </button>
          </div>

          {/* MODAL A PANTALLA COMPLETA (versión móvil/tablet) */}
          {showVideoModal && (
            <div className="fixed inset-0 z-50 bg-[#ff9214]/10 backdrop-blur-sm">
              <div className="w-full h-full p-4 md:p-8">
                <div className="relative w-full h-full">
                  {/* Botón "X" para cerrar */}
                  <button
                    onClick={() => setShowVideoModal(false)}
                    className="
                      absolute top-4 right-4 z-20 w-10 h-10
                      bg-[#ff9214]/10 hover:bg-[#ff9214]/20
                      rounded-full flex items-center justify-center
                      transition-all duration-300 backdrop-blur-sm
                    "
                  >
                    <IoClose className="text-[#ff9214] text-2xl" />
                  </button>

                  {/* Contenido principal (Video + Texto + Redes) */}
                  <div className="w-full h-full flex flex-col">
                    <div className="text-left mb-6 md:mb-8 transform transition-all duration-500 mt-16 md:mt-0">
                      <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 md:mb-6 font-inter leading-tight tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-[#ff9214] to-[#ff9214]">
                        Aprende a facturar y a usar el panel de control de Dinvbox
                      </h1>
                      <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl font-outfit leading-relaxed bg-[#ff9214]/10 p-3 md:p-4 rounded-lg">
                        Simplifica tu facturación electrónica y haz que tu
                        empresa sea más eficiente.
                        <br />
                        ¡Empieza ahora con Dinvbox!
                      </p>
                    </div>

                    <div className="flex-grow relative w-full rounded-lg overflow-hidden">
                      <iframe
                        className="absolute top-0 left-0 w-full h-full"
                        src={`${VIDEO_URL}&autoplay=1`}
                        frameBorder="0"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                        title="Video Móvil Pantalla Completa"
                      ></iframe>
                    </div>

                    <div className="mt-8 flex justify-center">
                      <div className="flex flex-wrap justify-center gap-4 max-w-md">
                        {socialIcons.map((social) => {
                          const SocialIcon = social.icon;
                          return (
                            <button
                              key={social.id}
                              onClick={() => handleShare(social.shareUrl)}
                              className={`
                                w-12 h-12 bg-[#ff9214]/10 rounded-full flex items-center justify-center
                                transition-all duration-300 cursor-pointer hover:bg-[#ff9214]/20
                                ${social.color} group
                              `}
                              title={`Compartir en ${social.name}`}
                            >
                              <SocialIcon className="text-2xl text-[#ff9214] transition-transform duration-300 group-hover:scale-110" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECCIÓN: OLVIDASTE TU CONTRASEÑA */}
          {showForgotPassword ? (
            <div>
              <div className="text-center">
                <h2 className="text-3xl font-bold text-gray-900">
                  Recuperar Contraseña
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  Ingresa tu correo electrónico para recuperar tu contraseña
                </p>
              </div>

              <form onSubmit={handleRecoverPassword} className="mt-8 space-y-6">
                <div>
                  <label
                    htmlFor="recovery-email"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Correo electrónico
                  </label>
                  <div className="mt-1 relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Icon
                        icon="tabler:mail-filled"
                        width="24"
                        height="24"
                        className="text-gray-400"
                      />
                    </span>
                    <input
                      id="recovery-email"
                      type="email"
                      required
                      placeholder="Ej. ejemplo@correo.com"
                      className="block w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff9214] focus:border-transparent"
                      value={recoveryEmail}
                      onChange={(e) => setRecoveryEmail(e.target.value)}
                    />
                  </div>
                  {errors.recovery && (
                    <p className="mt-2 text-sm text-red-600" role="alert">
                      {errors.recovery}
                    </p>
                  )}
                </div>

                <div className="flex flex-col space-y-4">
                  <button
                    type="submit"
                    className="w-full justify-center py-3 px-4 text-sm font-medium rounded-xl text-white bg-[#ff9214] hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff9214]"
                  >
                    Recuperar tu contraseña
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(false)}
                    className="w-full py-3 px-4 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff9214]"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          ) : (
            // SECCIÓN LOGIN / REGISTRO
            <div>
              <div>
                <h2 className="mt-6 text-center text-4xl font-bold bg-gradient-to-r from-[#ff9214] to-[#ff9214] bg-clip-text text-transparent">
                  {isLogin ? "Bienvenido de nuevo" : "Únete a nosotros"}
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                  {isLogin ? "¿No tienes una cuenta?" : "¿Ya tienes una cuenta?"}{" "}
                  <button
                    onClick={() => setIsLogin(!isLogin)}
                    className="font-medium text-[#ff9214] hover:brightness-125 focus:outline-none focus:underline transition-colors duration-200"
                  >
                    {isLogin ? "Regístrate" : "Inicia sesión"}
                  </button>
                </p>
              </div>

              <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                <div className="space-y-4">
                  {/* CAMPOS DE REGISTRO (solo visibles si !isLogin) */}
                  {!isLogin && (
                    <>
                      <div>
                        <label
                          htmlFor="nombre"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Nombre
                        </label>
                        <div className="mt-1 relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Icon
                              icon="solar:user-bold"
                              width="24"
                              height="24"
                              className="text-gray-400"
                            />
                          </span>
                          <input
                            id="nombre"
                            name="nombre"
                            type="text"
                            required
                            placeholder="Ej. Juan Pérez"
                            className={`block w-full pl-12 pr-4 py-3 border ${
                              errors.nombre
                                ? "border-red-500"
                                : "border-gray-300"
                            } rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff9214] focus:border-transparent`}
                            value={formData.nombre}
                            onChange={handleInputChange}
                            aria-invalid={errors.nombre ? "true" : "false"}
                            aria-describedby="nombre-error"
                          />
                        </div>
                        {errors.nombre && (
                          <p
                            className="mt-2 text-sm text-red-600"
                            id="nombre-error"
                            role="alert"
                          >
                            {errors.nombre}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="username"
                          className="block text-sm font-medium text-gray-700"
                        >
                          Nombre de usuario
                        </label>
                        <div className="mt-1 relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Icon
                              icon="solar:user-bold"
                              width="24"
                              height="24"
                              className="text-gray-400"
                            />
                          </span>
                          <input
                            id="username"
                            name="username"
                            type="text"
                            required
                            placeholder="Ej. juanperez123"
                            className={`block w-full pl-12 pr-4 py-3 border ${
                              errors.username
                                ? "border-red-500"
                                : "border-gray-300"
                            } rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff9214] focus:border-transparent`}
                            value={formData.username}
                            onChange={handleInputChange}
                            aria-invalid={errors.username ? "true" : "false"}
                            aria-describedby="username-error"
                          />
                        </div>
                        {errors.username && (
                          <p
                            className="mt-2 text-sm text-red-600"
                            id="username-error"
                            role="alert"
                          >
                            {errors.username}
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  {/* CAMPO DE CORREO */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Correo electrónico
                    </label>
                    <div className="mt-1 relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Icon
                          icon="tabler:mail-filled"
                          width="24"
                          height="24"
                          className="text-gray-400"
                        />
                      </span>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="Ej. ejemplo@correo.com"
                        className={`block w-full pl-12 pr-4 py-3 border ${
                          errors.email ? "border-red-500" : "border-gray-300"
                        } rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff9214] focus:border-transparent`}
                        value={formData.email}
                        onChange={handleInputChange}
                        aria-invalid={errors.email ? "true" : "false"}
                        aria-describedby="email-error"
                      />
                    </div>
                    {errors.email && (
                      <p
                        className="mt-2 text-sm text-red-600"
                        id="email-error"
                        role="alert"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* CONTRASEÑA */}
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Contraseña
                    </label>
                    <div className="mt-1 relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Icon
                          icon="mynaui:lock-password-solid"
                          width="24"
                          height="24"
                          className="text-gray-400"
                        />
                      </span>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        required
                        placeholder="Mínimo 8 caracteres"
                        className={`block w-full pl-12 pr-10 py-3 border ${
                          errors.password
                            ? "border-red-500"
                            : "border-gray-300"
                        } rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff9214] focus:border-transparent`}
                        value={formData.password}
                        onChange={handleInputChange}
                        aria-invalid={errors.password ? "true" : "false"}
                        aria-describedby="password-error"
                      />
                      {/* Botón de mostrar/ocultar contraseña */}
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? (
                          <FaEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        ) : (
                          <FaEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                        )}
                      </button>
                    </div>
                    {!isLogin && (
                      <div className="mt-2">
                        <div className="flex space-x-2">
                          {[1, 2, 3, 4].map((segment) => (
                            <div
                              key={segment}
                              className={`h-1.5 w-1/4 rounded-full transition-all duration-300 ${getPasswordStrengthColor(
                                calculatePasswordStrength(formData.password)
                              )}`}
                            />
                          ))}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          Fortaleza de la contraseña:{" "}
                          {getPasswordStrengthLabel(
                            calculatePasswordStrength(formData.password)
                          )}
                        </p>
                      </div>
                    )}
                    {errors.password && (
                      <p
                        className="mt-2 text-sm text-red-600"
                        id="password-error"
                        role="alert"
                      >
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* CONFIRMAR CONTRASEÑA (sólo registro) */}
                  {!isLogin && (
                    <div>
                      <label
                        htmlFor="confirmPassword"
                        className="block text-sm font-medium text-gray-700"
                      >
                        Confirmar Contraseña
                      </label>
                      <div className="mt-1 relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Icon
                            icon="mynaui:lock-password-solid"
                            width="24"
                            height="24"
                            className="text-gray-400"
                          />
                        </span>
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          required
                          placeholder="Repite la contraseña"
                          className={`block w-full pl-12 pr-10 py-3 border ${
                            errors.confirmPassword
                              ? "border-red-500"
                              : "border-gray-300"
                          } rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[#ff9214] focus:border-transparent`}
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          aria-invalid={
                            errors.confirmPassword ? "true" : "false"
                          }
                          aria-describedby="confirm-password-error"
                        />
                        {/* Botón mostrar/ocultar confirmPass */}
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                        >
                          {showConfirmPassword ? (
                            <FaEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                          ) : (
                            <FaEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                          )}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p
                          className="mt-2 text-sm text-red-600"
                          id="confirm-password-error"
                          role="alert"
                        >
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* LINK "¿Olvidaste tu contraseña?" (solo login) */}
                {isLogin && (
                  <div className="flex items-center justify-center">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-sm text-[#ff9214] hover:brightness-125 focus:outline-none focus:underline transition-colors duration-200"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                )}

                {/* Error global al hacer submit */}
                {errors.submit && (
                  <div className="text-red-600 text-sm text-center">
                    {errors.submit}
                  </div>
                )}

                {/* BOTÓN PRINCIPAL (LOGIN / REGISTRO) */}
                <div className="space-y-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="group relative w-full flex justify-center py-3 px-4 text-sm font-medium rounded-xl text-white bg-[#ff9214] hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#ff9214] transition-all duration-200 transform hover:scale-[1.02]"
                  >
                    {loading ? (
                      <FaSpinner className="animate-spin h-5 w-5" />
                    ) : (
                      <span>{isLogin ? "Iniciar sesión" : "Registrarse"}</span>
                    )}
                  </button>

                  {/* SEPARADOR "O continuar con" */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">
                        O continuar con
                      </span>
                    </div>
                  </div>

                  {/* Botón Google */}
                  <div>
                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-xl shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 transition-all duration-200"
                    >
                      <FaGoogle className="h-5 w-5 text-red-500 mr-2" />
                      <span>Continuar con Google</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* TEXTO EXTRA */}
              <div className="mt-6 text-xs text-gray-600 text-center px-4 space-y-4">
                <p>
                  Al registrarte en la plataforma de Dinvbox entiendes y aceptas
                  nuestros Términos y Condiciones y la Política de Privacidad.
                  Este sitio está protegido por Google reCAPTCHA para asegurar
                  que no eres un robot. Más información
                </p>
                <p>
                  ¿Necesitas ayuda? Contáctanos en{" "}
                  <a
                    href="mailto:soporte@dinvbox.io"
                    className="font-medium text-[#ff9214] hover:brightness-125 focus:outline-none focus:underline transition-colors duration-200"
                  >
                    soporte@dinvbox.io
                  </a>
                </p>
                <p className="pt-2">&copy; 2025 Dinvbox - Facturación Electrónica</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthForms;
