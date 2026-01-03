import { createContext, useContext, useState, ReactNode } from "react";

type Language = "en" | "es";

interface Translations {
  [key: string]: {
    [K in Language]: string;
  };
}

const translations: Translations = {
  nav_home: { en: "Home", es: "Inicio" },
  nav_services: { en: "Services", es: "Servicios" },
  nav_track: { en: "Track", es: "Seguimiento" },
  nav_about: { en: "About", es: "Nosotros" },
  nav_dashboard: { en: "Dashboard", es: "Panel" },
  nav_login: { en: "Login", es: "Iniciar Sesión" },
  nav_logout: { en: "Logout", es: "Cerrar Sesión" },
  hero_title: { en: "Reliable Global Shipping", es: "Envío Global Confiable" },
  hero_subtitle: { en: "Fast, secure, and transparent logistics for your business.", es: "Logística rápida, segura y transparente para su negocio." },
  track_placeholder: { en: "Enter Tracking ID", es: "Ingrese ID de Seguimiento" },
  track_button: { en: "Track Package", es: "Rastrear Paquete" },
  chat_welcome: { en: "Hello! How can I help you with your shipping today?", es: "¡Hola! ¿Cómo puedo ayudarle con su envío hoy?" },
  chat_active: { en: "Live Chat Active", es: "Chat en Vivo Activo" },
  chat_online: { en: "Our support agents are online and ready to help you.", es: "Nuestros agentes de soporte están en línea y listos para ayudarle." },
  chat_placeholder: { en: "Type your message...", es: "Escriba su mensaje..." },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  return context;
}
