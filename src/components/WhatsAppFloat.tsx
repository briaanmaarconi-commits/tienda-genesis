import { MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/hooks/useShopData";
import { trackWhatsAppContact } from "@/lib/metaPixel";

import { useLocation } from "react-router-dom";

const WhatsAppFloat = () => {
  const path = useLocation().pathname;
  // Cart and product pages have a bottom action bar on mobile: lift the button above it.
  const inCart = path === "/carrito" || path.startsWith("/producto/");
  const { data } = useSiteSettings();
  if (!data?.whatsapp) return null;
  const num = data.whatsapp.replace(/\D/g, "");
  return (
    <a
      href={`https://wa.me/${num}`}
      onClick={() => trackWhatsAppContact("floating")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp"
      className={`fixed right-4 z-50 grid h-12 w-12 place-items-center rounded-full bg-[hsl(142_70%_45%)] text-white shadow-lg transition-transform hover:scale-110 lg:bottom-6 ${inCart ? "bottom-[calc(6rem+env(safe-area-inset-bottom))]" : "bottom-6"}`}
    >
      <MessageCircle />
    </a>
  );
};

export default WhatsAppFloat;
