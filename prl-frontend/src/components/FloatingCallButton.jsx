import React from "react";
import { Phone } from "lucide-react";

const PHONE_NUMBER = "+919650508381";
const DISPLAY_PHONE = "+91 9650508381";

const FloatingCallButton = () => {
  return (
    <a
      href={`tel:${PHONE_NUMBER}`}
      aria-label={`Call ${DISPLAY_PHONE}`}
      title={`Call ${DISPLAY_PHONE}`}
      className="fixed bottom-5 left-5 z-50 group flex items-center justify-center rounded-full bg-red-600 hover:bg-red-700 text-white p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-red-500/40 animate-ping pointer-events-none"
      />
      <Phone className="relative h-7 w-7" aria-hidden="true" />
      <span className="hidden md:group-hover:inline-block ml-2 pr-1 text-sm font-semibold whitespace-nowrap relative">
        {DISPLAY_PHONE}
      </span>
    </a>
  );
};

export default FloatingCallButton;
