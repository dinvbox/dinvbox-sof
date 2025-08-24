// src/components/PrivateRoute.jsx
import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const PrivateRoute = () => {
  // Verificamos si hay token en localStorage
  const token = localStorage.getItem("token");

  // Si no hay token, redirige al login ("/")
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // Si hay token, renderiza las rutas anidadas
  return <Outlet />;
};

export default PrivateRoute;
