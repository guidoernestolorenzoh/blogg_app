import {
  BookOpen,
  ShieldKeyhole,
  ArrowRightFromSquare,
  CircleLetterA,
  CircleLetterB,
  CircleLetterC,
  PlanetEarth,
  Books,
  QuoteOpen,
  Book,
  PersonFill,
  FileText,
} from "@gravity-ui/icons";
import React from "react";

export function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  if (diff < 0) return "justo ahora";

  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return "justo ahora";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)
    return `hace ${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `hace ${hours} ${hours === 1 ? "hora" : "horas"}`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `hace ${days} ${days === 1 ? "día" : "días"}`;

  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `hace ${weeks} ${weeks === 1 ? "semana" : "semanas"}`;

  const months = Math.floor(days / 30);
  if (months < 12) return `hace ${months} ${months === 1 ? "mes" : "meses"}`;

  const years = Math.floor(days / 365);
  return `hace ${years} ${years === 1 ? "año" : "años"}`;
}

export const formatDate = (date) => {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
};

export const formatearTextoEnParrafos = (texto, oracionesPorParrafo = 3) => {
  if (!texto) return [];

  const oraciones = texto.match(/[^.!?]+[.!?]+(\s|$)/g) || [texto];

  if (oraciones.length === 1 && oraciones[0].length > 100) {
    return dividirPorLongitud(oraciones[0], 40); // 40 palabras por párrafo aprox.
  }

  const parrafos = [];
  for (let i = 0; i < oraciones.length; i += oracionesPorParrafo) {
    // Unimos las oraciones del bloque y limpiamos espacios extra
    const parrafo = oraciones
      .slice(i, i + oracionesPorParrafo)
      .join(" ")
      .trim();
    parrafos.push(parrafo);
  }

  return parrafos;
};

export const validateField = (field, value) => {
  switch (field) {
    case "name":
      return value.trim() ? "" : "Please enter a name.";
    case "email":
      return validateEmail(value) ? "" : "Please enter a valid email.";
    case "password":
      return value.length >= 6 ? "" : "Password must be at least 6 characters.";
    default:
      return "";
  }
};

export const validateEmail = (email) => {
  if (typeof email !== "string") return false;
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email.trim());
};

const dividirPorLongitud = (texto, palabrasPorParrafo) => {
  const palabras = texto.split(" ");
  const parrafos = [];
  let parrafoActual = [];

  palabras.forEach((palabra, index) => {
    parrafoActual.push(palabra);
    if (
      parrafoActual.length >= palabrasPorParrafo ||
      index === palabras.length - 1
    ) {
      parrafos.push(parrafoActual.join(" "));
      parrafoActual = [];
    }
  });

  return parrafos;
};

const IconABC = () =>
  React.createElement(
    "span",
    { className: "inline-flex items-center", "aria-label": "ABC" },
    React.createElement(CircleLetterA, { className: "w-4 h-4" }),
    React.createElement(CircleLetterB, { className: "w-4 h-4 -ml-1" }),
    React.createElement(CircleLetterC, { className: "w-4 h-4 -ml-1" }),
  );

const SIDEBARITEMS = [
  {
    id: 1,
    icon: IconABC,
    label: "ABC Vida Cristiana",
    path: "/category/abc-vida-cristiana",
  },
  {
    id: 2,
    icon: BookOpen,
    label: "Estudios Bíblicos",
    path: "/category/estudios-biblicos",
  },
  {
    id: 3,
    icon: PlanetEarth,
    label: "Estrategias para Evangelizar",
    path: "/category/estrategias-para-evangelizar",
  },
  {
    id: 4,
    icon: Book,
    label: "Prédicas y Enseñanzas",
    path: "/category/predicas-y-ensenanzas",
  },
  {
    id: 5,
    icon: QuoteOpen,
    label: "Reflexiones Cristianas",
    path: "/category/reflexiones-cristianas",
  },
  {
    id: 6,
    icon: Books,
    label: "Materiales de Estudios",
    path: "/category/materiales-de-estudios",
  },
];

const NAVBARITEMS = [
  { id: 1, label: "Authors", path: "/authors" },
  { id: 2, label: "About Us", path: "/about-us" },
  { id: 3, label: "Contact Us", path: "/contact-us" },
];

const AVATARITEMS = [
  { id: 1, icon: FileText, label: "My Posts" },
  { id: 2, icon: PersonFill, label: "My Profile" },
  { id: 3, icon: ShieldKeyhole, label: "Admin Panel" },
  { id: 4, icon: ArrowRightFromSquare, label: "Log out" },
];

export { SIDEBARITEMS, NAVBARITEMS, AVATARITEMS };
